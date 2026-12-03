import { z } from 'zod'

/**
 * Strong password policy:
 * - At least 8 characters
 * - At least 1 uppercase letter
 * - At least 1 lowercase letter
 * - At least 1 digit
 * - At least 1 special character
 */
export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters long')
  .max(128, 'Password must not exceed 128 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number')
  .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character')

export function validatePasswordStrength(password: string): {
  valid: boolean
  errors: string[]
} {
  const result = passwordSchema.safeParse(password)
  if (result.success) {
    return { valid: true, errors: [] }
  }
  return {
    valid: false,
    errors: result.error.issues.map((issue) => issue.message),
  }
}

/**
 * Prevents Open Redirect vulnerabilities by only allowing relative paths
 * starting with a single '/' (not '//' or 'https://').
 */
export function isSafeRedirectPath(path: string | null | undefined): path is string {
  if (!path || typeof path !== 'string') return false
  if (!path.startsWith('/')) return false
  if (path.startsWith('//') || path.startsWith('/\\')) return false
  try {
    const decoded = decodeURIComponent(path)
    if (decoded.startsWith('//') || decoded.includes('://')) return false
  } catch {
    return false
  }
  return true
}

export function sanitizeRedirectPath(path: string | null | undefined, fallback = '/dashboard'): string {
  return isSafeRedirectPath(path) ? path : fallback
}

// =========================================================
// File Upload Validation & Magic Byte Verification
// =========================================================
export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
] as const

export const ALLOWED_IMAGE_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'gif'] as const

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024 // 5 MB

export function sanitizeFilename(filename: string): string {
  return filename
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/\.{2,}/g, '.')
    .slice(0, 100)
}

/**
 * Verifies the actual file signature (magic bytes) to prevent MIME-type spoofing
 * (e.g. uploading an HTML/JS/executable renamed to .png).
 */
export async function verifyImageMagicBytes(file: File): Promise<boolean> {
  if (typeof file.slice !== 'function') return false
  const buffer = await file.slice(0, 12).arrayBuffer()
  const bytes = new Uint8Array(buffer)
  if (bytes.length < 4) return false

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return true
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return true
  }
  // GIF: 47 49 46 38 (GIF8)
  if (
    bytes[0] === 0x47 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x38
  ) {
    return true
  }
  // WebP: RIFF....WEBP
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return true
  }

  return false
}

export async function validateImageFile(file: File): Promise<{
  valid: boolean
  error?: string
}> {
  if (!file) {
    return { valid: false, error: 'No file provided' }
  }

  if (file.size <= 0 || file.size > MAX_IMAGE_SIZE_BYTES) {
    return {
      valid: false,
      error: `File size must be between 1 byte and ${MAX_IMAGE_SIZE_BYTES / (1024 * 1024)} MB`,
    }
  }

  if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number])) {
    return {
      valid: false,
      error: 'Invalid file type. Only JPEG, PNG, WebP, and GIF images are allowed.',
    }
  }

  const ext = file.name.split('.').pop()?.toLowerCase() ?? ''
  if (!ALLOWED_IMAGE_EXTENSIONS.includes(ext as (typeof ALLOWED_IMAGE_EXTENSIONS)[number])) {
    return {
      valid: false,
      error: 'Invalid file extension. Allowed: .jpg, .jpeg, .png, .webp, .gif',
    }
  }

  const validMagic = await verifyImageMagicBytes(file)
  if (!validMagic) {
    return {
      valid: false,
      error: 'File content does not match a valid image signature.',
    }
  }

  return { valid: true }
}

// =========================================================
// Cloudinary Signing Validation
// =========================================================
export const ALLOWED_UPLOAD_FOLDERS = [
  'users',
  'teams',
  'tournaments',
  'gallery',
  'games',
  'posts',
  'sponsors',
  'committee',
  'proofs',
  'diuec',
  'uploads',
] as const

export const cloudinarySignRequestSchema = z.object({
  paramsToSign: z.object({
    timestamp: z.number().int().positive(),
    folder: z
      .string()
      .trim()
      .min(1)
      .max(100)
      .regex(/^[a-zA-Z0-9_/-]+$/, 'Invalid folder path')
      .refine(
        (folder) => {
          const root = folder.split('/')[0]
          return ALLOWED_UPLOAD_FOLDERS.includes(root as (typeof ALLOWED_UPLOAD_FOLDERS)[number])
        },
        { message: 'Upload folder is not in the allowlist' }
      )
      .optional(),
  }),
})
