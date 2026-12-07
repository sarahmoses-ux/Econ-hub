const maxBytes = 10 * 1024 * 1024
const prefix = 'materials/'
const json = (data, status = 200) => Response.json(data, {
  status,
  headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
})

async function readSmallJson(request) {
  if (!request.headers.get('Content-Type')?.startsWith('application/json') || !request.body) return null
  try {
    let bytes = 0
    const stream = request.body.pipeThrough(new TransformStream({
      transform(chunk, controller) {
        bytes += chunk.byteLength
        if (bytes > 4096) controller.error(new Error('Request too large'))
        else controller.enqueue(chunk)
      },
    }))
    return await new Response(stream).json()
  } catch {
    return null
  }
}

export function createWorker(assets, courses, universities, curriculum, lessonPaths, maxScore, indicators) {
  const pulse = createPulseFeed(indicators)
  const account = accountHandler(universities, lessonPaths, maxScore)

  function materialFields(input) {
    const field = name => typeof input[name] === 'string' ? input[name].trim() : ''
    const course = courses.find(item => item.id === field('course'))
    const university = field('university')
    const topic = field('topic')
    const title = field('title')
    const validUniversity = university === 'all' || (
      universities.some(item => item.id === university) && curriculum[university]?.includes(course?.id)
    )
    if (!title || title.length > 120 || !course || !validUniversity ||
      String(course.level) !== field('level') || (topic && !course.topics.includes(topic))) return null
    return { title, university, level: String(course.level), course: course.id, topic }
  }
  async function library(request, env, url) {
    const identity = request.headers.get('oai-authenticated-user-id')
    if (!identity) return json({ error: 'Sign in to open the shared library.' }, 401)
    const email = request.headers.get('oai-authenticated-user-email')
    const canPublish = Boolean(email && email.toLowerCase() === env.ECONHUB_ADMIN_EMAIL?.trim().toLowerCase())
    const bucket = env.LIBRARY_FILES
    if (!bucket) return json({ error: 'Shared library storage is unavailable.' }, 503)

    if (url.pathname === '/api/library' && request.method === 'GET') {
      const materials = []
      let cursor
      do {
        const page = await bucket.list({ prefix, include: ['customMetadata'], cursor })
        for (const item of page.objects) {
          if (item.customMetadata && (canPublish || item.customMetadata.visibility !== 'unpublished')) materials.push({
            ...item.customMetadata, id: item.key.slice(prefix.length), size: item.size,
          })
        }
        cursor = page.truncated ? page.cursor : undefined
      } while (cursor)
      materials.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
      return json({ canPublish, materials })
    }

    if (url.pathname === '/api/library' && request.method === 'POST') {
      if (!canPublish || request.headers.get('Origin') !== url.origin) {
        return json({ error: 'Only the library administrator can publish.' }, 403)
      }
      const contentLength = Number(request.headers.get('Content-Length'))
      if (contentLength > maxBytes + 32_768) {
        return json({ error: 'Choose a PDF of 10 MB or smaller.' }, 413)
      }
      if (!request.body) return json({ error: 'Choose a PDF to upload.' }, 400)
      let bytes = 0
      const limitedBody = request.body.pipeThrough(new TransformStream({
        transform(chunk, controller) {
          bytes += chunk.byteLength
          if (bytes > maxBytes + 32_768) controller.error(new Error('Upload too large'))
          else controller.enqueue(chunk)
        },
      }))
      let form
      try {
        form = await new Response(limitedBody, {
          headers: { 'Content-Type': request.headers.get('Content-Type') ?? '' },
        }).formData()
      } catch {
        return bytes > maxBytes + 32_768
          ? json({ error: 'Choose a PDF of 10 MB or smaller.' }, 413)
          : json({ error: 'The upload could not be read.' }, 400)
      }
      const fields = materialFields(Object.fromEntries(form))
      const file = form.get('file')
      if (!fields) return json({ error: 'Check the title, university, level, course, and topic.' }, 400)
      if (form.get('authorized') !== 'yes') {
        return json({ error: 'Confirm that you have permission to share this file.' }, 400)
      }
      if (!(file instanceof File) || file.size > maxBytes ||
        !file.name.toLowerCase().endsWith('.pdf') || await file.slice(0, 5).text() !== '%PDF-') {
        return json({ error: 'Choose a valid PDF of 10 MB or smaller.' }, 400)
      }
      const id = crypto.randomUUID()
      const material = {
        ...fields,
        publishedAt: new Date().toISOString(),
      }
      await bucket.put(prefix + id, await file.arrayBuffer(), { customMetadata: material })
      return json({ ...material, id, size: file.size }, 201)
    }

    const path = /^\/api\/library\/([a-f0-9-]{36})$/.exec(url.pathname)
    if (path && request.method === 'PATCH') {
      if (!canPublish || request.headers.get('Origin') !== url.origin) {
        return json({ error: 'Only the library administrator can manage materials.' }, 403)
      }
      const body = await readSmallJson(request)
      const fields = body && materialFields(body)
      if (!fields || !['published', 'unpublished'].includes(body.visibility)) {
        return json({ error: 'Check the material details and visibility.' }, 400)
      }
      const key = prefix + path[1]
      const file = await bucket.get(key)
      if (!file?.customMetadata) return json({ error: 'This resource is unavailable.' }, 404)
      const material = { ...file.customMetadata, ...fields, visibility: body.visibility }
      const saved = await bucket.put(key, await file.arrayBuffer(), {
        customMetadata: material,
        onlyIf: { etagMatches: file.etag },
      })
      if (!saved) return json({ error: 'This material changed. Reload the library and try again.' }, 409)
      return json({ ...material, id: path[1], size: file.size })
    }
    if (path && request.method === 'GET') {
      const file = await bucket.get(prefix + path[1])
      if (!file || file.customMetadata?.visibility === 'unpublished') return json({ error: 'This resource is unavailable.' }, 404)
      const filename = encodeURIComponent(file.customMetadata?.title ?? 'econhub-material')
        .replace(/['()*]/g, char => '%' + char.charCodeAt(0).toString(16))
      return new Response(file.body, { headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="econhub-material.pdf"; filename*=UTF-8''${filename}.pdf`,
        'Content-Length': String(file.size),
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
      } })
    }
    return json({ error: 'Resource unavailable.' }, 404)
  }

  return {
    async fetch(request, env) {
      const url = new URL(request.url)
      if (url.pathname.startsWith('/api/')) {
        try {
          if (url.pathname === '/api/pulse' && request.method === 'GET') return json(await pulse())
          return await (url.pathname === '/api/account' ? account(request, env, url) : library(request, env, url))
        } catch {
          return json({ error: 'The request failed. Try again.' }, 503)
        }
      }
      const asset = assets[url.pathname]
      if (!Object.hasOwn(assets, url.pathname)) return new Response('Page unavailable', { status: 404 })
      return new Response(request.method === 'HEAD' ? null : Uint8Array.from(atob(asset.body), char => char.charCodeAt(0)), {
        headers: {
          'Content-Type': asset.type,
          'Cache-Control': url.pathname.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache',
          'X-Content-Type-Options': 'nosniff',
        },
      })
    },
  }
}
