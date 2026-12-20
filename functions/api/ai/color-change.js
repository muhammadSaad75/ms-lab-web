// Cloudflare Pages Function: POST /api/ai/color-change
// Proxies to Garmo Clothes Color Changer API.
// API key must be set as GARMO_API_KEY environment variable in Cloudflare Pages.
export async function onRequest({ request, env }) {
  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers: { 'content-type': 'application/json' } })
  }

  const apiKey = env.GARMO_API_KEY
  if (!apiKey) {
    return new Response(JSON.stringify({ error: 'AI color change not configured' }), { status: 500, headers: { 'content-type': 'application/json' } })
  }

  let body
  try {
    body = await request.json()
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON body' }), { status: 400, headers: { 'content-type': 'application/json' } })
  }

  const { image_url, color_hex, color_name, garment } = body
  if (!image_url || !color_hex) {
    return new Response(JSON.stringify({ error: 'image_url and color_hex are required' }), { status: 400, headers: { 'content-type': 'application/json' } })
  }

  try {
    // Start the async color change job
    const startResp = await fetch('https://api.garmo.studio/v1/edit/color', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': crypto.randomUUID(),
      },
      body: JSON.stringify({
        image_url,
        color_hex,
        color_name: color_name || '',
        garment: garment || 'clothing',
      }),
    })

    if (!startResp.ok) {
      const errText = await startResp.text().catch(() => '')
      return new Response(JSON.stringify({ error: `Garmo API error (${startResp.status}): ${errText || startResp.statusText}` }), { status: startResp.status, headers: { 'content-type': 'application/json' } })
    }

    const job = await startResp.json()
    const jobId = job.job_id || job.id

    // Poll for result (Garmo returns images in 20-90 seconds)
    const maxWait = 120000 // 2 minutes max
    const pollInterval = 3000 // poll every 3 seconds
    let elapsed = 0

    while (elapsed < maxWait) {
      await new Promise(r => setTimeout(r, pollInterval))
      elapsed += pollInterval

      const statusResp = await fetch(`https://api.garmo.studio/v1/jobs/${jobId}`, {
        headers: { 'Authorization': `Bearer ${apiKey}` },
      })

      if (!statusResp.ok) {
        const errText = await statusResp.text().catch(() => '')
        return new Response(JSON.stringify({ error: `Job status error (${statusResp.status}): ${errText || statusResp.statusText}` }), { status: statusResp.status, headers: { 'content-type': 'application/json' } })
      }

      const status = await statusResp.json()

      if (status.status === 'completed' || status.status === 'done' || status.status === 'succeeded') {
        const resultImage = status.result_image || status.result?.image_url || status.output_image || status.image_url
        if (!resultImage) {
          return new Response(JSON.stringify({ error: 'Job completed but no result image found' }), { status: 500, headers: { 'content-type': 'application/json' } })
        }
        return new Response(JSON.stringify({ image_url: resultImage, job_id: jobId }), { status: 200, headers: { 'content-type': 'application/json' } })
      }

      if (status.status === 'failed' || status.status === 'error' || status.status === 'cancelled') {
        return new Response(JSON.stringify({ error: 'AI color change job failed' }), { status: 500, headers: { 'content-type': 'application/json' } })
      }

      // Still processing, continue polling
    }

    return new Response(JSON.stringify({ error: 'Job timed out. Please try again.' }), { status: 504, headers: { 'content-type': 'application/json' } })
  } catch (err) {
    return new Response(JSON.stringify({ error: err instanceof Error ? err.message : 'Server error' }), { status: 500, headers: { 'content-type': 'application/json' } })
  }
}
