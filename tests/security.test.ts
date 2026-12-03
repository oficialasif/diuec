import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {
  validatePasswordStrength,
  isSafeRedirectPath,
  sanitizeRedirectPath,
  sanitizeFilename,
  verifyImageMagicBytes,
  cloudinarySignRequestSchema,
} from '../src/lib/security/validation'
import { checkRateLimit } from '../src/lib/security/rate-limiter'

async function runTests() {
  let passed = 0
  const test = async (name: string, fn: () => void | Promise<void>) => {
    await fn()
    passed += 1
    console.log(`PASS: ${name}`)
  }

  // 1. Open Redirect & Path Traversal
  await test('Open Redirect: blocks external URLs and protocol-relative paths', () => {
    assert.equal(isSafeRedirectPath('/dashboard'), true)
    assert.equal(isSafeRedirectPath('/diuec/dashboard'), true)
    assert.equal(isSafeRedirectPath('//evil.com'), false)
    assert.equal(isSafeRedirectPath('https://evil.com'), false)
    assert.equal(isSafeRedirectPath('/%2f%2fevil.com'), false)
    assert.equal(sanitizeRedirectPath('https://evil.com', '/dashboard'), '/dashboard')
  })

  // 2. Strong Password Policy
  await test('Password Policy: enforces length, case, digit, and special char', () => {
    assert.equal(validatePasswordStrength('123456').valid, false)
    assert.equal(validatePasswordStrength('password123').valid, false)
    assert.equal(validatePasswordStrength('Password123').valid, false)
    assert.equal(validatePasswordStrength('StrongP@ss1').valid, true)
  })

  // 3. Filename Sanitization
  await test('Filename Sanitization: strips path traversal and unsafe characters', () => {
    const cleaned = sanitizeFilename('../../etc/passwd<script>.png')
    assert.equal(cleaned.includes('..'), false)
    assert.equal(cleaned.includes('/'), false)
    assert.equal(cleaned.includes('<'), false)
  })

  // 4. File Upload Magic Bytes (Spoofing Prevention)
  await test('File Magic Bytes: accepts valid PNG/JPEG and rejects spoofed HTML/EXE', async () => {
    const validPng = new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])], 'avatar.png', {
      type: 'image/png',
    })
    assert.equal(await verifyImageMagicBytes(validPng), true)

    const validJpeg = new File([new Uint8Array([0xff, 0xd8, 0xff, 0xe0])], 'photo.jpg', {
      type: 'image/jpeg',
    })
    assert.equal(await verifyImageMagicBytes(validJpeg), true)

    const spoofedHtml = new File([new TextEncoder().encode('<script>alert(1)</script>')], 'evil.png', {
      type: 'image/png',
    })
    assert.equal(await verifyImageMagicBytes(spoofedHtml), false)
  })

  // 5. Cloudinary Signing Schema (Mass Assignment & Folder Allowlist)
  await test('Cloudinary Schema: allows valid folder and rejects unauthorized folders', () => {
    const now = Math.floor(Date.now() / 1000)
    assert.equal(
      cloudinarySignRequestSchema.safeParse({ paramsToSign: { timestamp: now, folder: 'teams' } }).success,
      true
    )
    assert.equal(
      cloudinarySignRequestSchema.safeParse({ paramsToSign: { timestamp: now, folder: '../../secrets' } }).success,
      false
    )
    assert.equal(
      cloudinarySignRequestSchema.safeParse({ paramsToSign: { timestamp: now, folder: 'unknown_bucket' } }).success,
      false
    )
  })

  // 6. Rate Limiting (Brute-force / API Abuse)
  await test('Rate Limiter: blocks requests exceeding threshold', () => {
    const key = `test-key-${Date.now()}`
    for (let i = 0; i < 5; i++) {
      assert.equal(checkRateLimit(key, { limit: 5, windowMs: 60_000 }).allowed, true)
    }
    const blocked = checkRateLimit(key, { limit: 5, windowMs: 60_000 })
    assert.equal(blocked.allowed, false)
    assert.ok(blocked.retryAfterSeconds >= 1)
  })

  // 7. Firebase Rules Verification
  await test('Firestore & Storage Rules: no wildcard allow and default-deny present', () => {
    const firestoreRules = fs.readFileSync(path.join(process.cwd(), 'firestore.rules'), 'utf8')
    const storageRules = fs.readFileSync(path.join(process.cwd(), 'storage.rules'), 'utf8')

    assert.equal(firestoreRules.includes('allow read, write: if true'), false)
    assert.equal(firestoreRules.includes('allow read, write: if false'), true)
    assert.equal(firestoreRules.includes("!request.resource.data.diff(resource.data).affectedKeys().hasAny(['role', 'uid'])"), true)

    assert.equal(storageRules.includes('allow read, write: if true'), false)
    assert.equal(storageRules.includes('allow read, write: if false'), true)
  })

  console.log(`\nAll ${passed} security tests passed.`)
}

runTests().catch((err) => {
  console.error(err)
  process.exit(1)
})
