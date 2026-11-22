export type LibraryMaterial = {
  id: string
  title: string
  university: string
  level: string
  course: string
  topic: string
  size: number
  visibility?: 'published' | 'unpublished'
  publishedAt: string
}

export type LibraryResponse = { canPublish: boolean; materials: LibraryMaterial[] }

export async function publishMaterial(form: FormData): Promise<LibraryMaterial> {
  const result = await fetch('/api/library', { method: 'POST', body: form })
  if (!result.headers.get('Content-Type')?.includes('application/json')) {
    throw new Error('Open the hosted EconHub site to publish files.')
  }
  const payload = await result.json()
  if (!result.ok) throw new Error(payload.error ?? 'The material could not be published.')
  return payload
}
