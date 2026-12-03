import { auth } from '@/lib/firebase'
import { validateImageFile } from '@/lib/security/validation'

export async function uploadImage(file: File, folder?: string): Promise<string> {
  // 1. Validate file extension, MIME type, size, and magic-byte signature
  const validation = await validateImageFile(file)
  if (!validation.valid) {
    throw new Error(validation.error || 'Invalid image file')
  }

  // 2. Require authenticated Firebase user
  const currentUser = auth.currentUser
  if (!currentUser) {
    throw new Error('You must be signed in to upload images.')
  }

  const idToken = await currentUser.getIdToken()
  const timestamp = Math.round(Date.now() / 1000)

  // Prepare params to sign
  const paramsToSign: { timestamp: number; folder?: string } = { timestamp }
  if (folder) {
    paramsToSign.folder = folder
  }

  // 3. Get Signature from server with Bearer token
  const signResponse = await fetch('/api/cloudinary/sign', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({ paramsToSign }),
  })

  if (!signResponse.ok) {
    const errorData = await signResponse.json().catch(() => ({}))
    throw new Error(errorData.error || 'Failed to sign upload request')
  }

  const { signature, apiKey, cloudName } = await signResponse.json()

  const formData = new FormData()
  formData.append('file', file)
  formData.append('api_key', apiKey)
  formData.append('timestamp', timestamp.toString())
  formData.append('signature', signature)
  if (folder) {
    formData.append('folder', folder)
  }

  // 4. Upload to Cloudinary
  const uploadResponse = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    {
      method: 'POST',
      body: formData,
    }
  )

  const data = await uploadResponse.json()

  if (!uploadResponse.ok) {
    throw new Error(data.error?.message || 'Upload failed')
  }

  return data.secure_url
}
