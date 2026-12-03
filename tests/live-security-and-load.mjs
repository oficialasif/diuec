import assert from 'node:assert/strict'

const BASE_URL = process.env.TEST_BASE_URL || 'http://127.0.0.1:3099'

async function runLiveSecurityChecks() {
  const results = []
  const check = async (id, category, scenario, target, expected, fn) => {
    try {
      const actual = await fn()
      results.push({ id, category, scenario, target, expected, actual, status: 'PASS' })
    } catch (err) {
      results.push({
        id,
        category,
        scenario,
        target,
        expected,
        actual: err instanceof Error ? err.message : String(err),
        status: 'FAIL',
      })
    }
  }

  // 1. Security Headers on Home
  await check(
    'SEC-HTTP-01',
    'Security Headers',
    'Verify HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy, CSP',
    'GET /',
    'All 6 security headers present; X-Powered-By absent',
    async () => {
      const res = await fetch(`${BASE_URL}/`)
      const h = res.headers
      assert.ok(h.get('strict-transport-security'), 'Missing HSTS')
      assert.equal(h.get('x-content-type-options'), 'nosniff')
      assert.equal(h.get('x-frame-options'), 'SAMEORIGIN')
      assert.equal(h.get('referrer-policy'), 'strict-origin-when-cross-origin')
      assert.equal(h.get('permissions-policy'), 'camera=(), microphone=(), geolocation=()')
      assert.ok(h.get('content-security-policy')?.includes("object-src 'none'"), 'Missing CSP')
      assert.equal(h.get('x-powered-by'), null)
      return `HTTP ${res.status}; all 6 headers verified; X-Powered-By=null`
    }
  )

  // 2. Unauthenticated Cloudinary Sign Blocked
  await check(
    'SEC-API-01',
    'Broken Access Control',
    'Reject unauthenticated Cloudinary signature request',
    'POST /api/cloudinary/sign',
    'HTTP 401 Unauthorized',
    async () => {
      const res = await fetch(`${BASE_URL}/api/cloudinary/sign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paramsToSign: { timestamp: Math.floor(Date.now() / 1000), folder: 'teams' } }),
      })
      assert.equal(res.status, 401)
      return `HTTP ${res.status} Unauthorized; Cache-Control=${res.headers.get('cache-control')}`
    }
  )

  // 3. Invalid Bearer Token Rejected on /api/auth
  await check(
    'SEC-AUTH-01',
    'Authentication Bypass',
    'Reject forged/invalid Firebase Bearer token on /api/auth',
    'POST /api/auth',
    'HTTP 401 Unauthorized',
    async () => {
      const res = await fetch(`${BASE_URL}/api/auth`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer forged.invalid.jwt.token',
        },
        body: JSON.stringify({}),
      })
      assert.equal(res.status, 401)
      return `HTTP ${res.status} Unauthorized`
    }
  )

  // 4. Protected Route Redirects Without Session
  await check(
    'SEC-AUTH-02',
    'Broken Access Control',
    'Redirect unauthenticated /dashboard request to /auth/login',
    'GET /dashboard',
    'HTTP 307 redirect to /auth/login?next=%2Fdashboard',
    async () => {
      const res = await fetch(`${BASE_URL}/dashboard`, { redirect: 'manual' })
      assert.equal(res.status, 307)
      const loc = res.headers.get('location') || ''
      assert.ok(loc.includes('/auth/login'), `Unexpected location: ${loc}`)
      return `HTTP ${res.status}; Location=${loc}`
    }
  )

  // 5. Admin Route Redirects Without Session
  await check(
    'SEC-ADMIN-01',
    'Privilege Escalation',
    'Redirect unauthenticated /diuec/dashboard request to /diuec',
    'GET /diuec/dashboard',
    'HTTP 307 redirect to /diuec',
    async () => {
      const res = await fetch(`${BASE_URL}/diuec/dashboard`, { redirect: 'manual' })
      assert.equal(res.status, 307)
      const loc = res.headers.get('location') || ''
      assert.ok(loc.endsWith('/diuec'), `Unexpected location: ${loc}`)
      return `HTTP ${res.status}; Location=${loc}`
    }
  )

  // 6. Open Redirect Prevention
  await check(
    'SEC-REDIR-01',
    'Open Redirect',
    'Strip external //evil.com redirect parameter',
    'GET /auth/login?next=//evil.com',
    'HTTP 307 stripping unsafe next param',
    async () => {
      const res = await fetch(`${BASE_URL}/auth/login?next=//evil.com`, { redirect: 'manual' })
      assert.equal(res.status, 307)
      const loc = res.headers.get('location') || ''
      assert.equal(loc.includes('evil.com'), false)
      return `HTTP ${res.status}; sanitized Location=${loc}`
    }
  )

  // 7. Rate Limiting on /api/auth (15/min)
  await check(
    'SEC-RATE-01',
    'Brute-Force / API Abuse',
    'Trigger HTTP 429 after exceeding 15 auth requests/minute',
    'POST /api/auth (burst x18)',
    'HTTP 429 Too Many Requests with Retry-After',
    async () => {
      let got429 = false
      let retryAfter = ''
      for (let i = 0; i < 18; i++) {
        const res = await fetch(`${BASE_URL}/api/auth`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idToken: 'invalid_token_payload_1234567890' }),
        })
        if (res.status === 429) {
          got429 = true
          retryAfter = res.headers.get('retry-after') || ''
          break
        }
      }
      assert.ok(got429, 'Did not receive HTTP 429')
      return `HTTP 429 triggered; Retry-After=${retryAfter}s`
    }
  )

  return results
}

async function runLoadTest1000() {
  const TOTAL_USERS = 1000
  const CONCURRENCY = 100
  const paths = ['/', '/tournaments', '/leaderboard', '/teams', '/about']
  const latencies = []
  const statusCounts = {}
  let failed = 0

  const startAll = performance.now()
  let index = 0

  async function worker() {
    while (true) {
      const current = index++
      if (current >= TOTAL_USERS) break
      const path = paths[current % paths.length]
      const t0 = performance.now()
      try {
        const res = await fetch(`${BASE_URL}${path}`, { redirect: 'manual' })
        await res.arrayBuffer()
        const dt = performance.now() - t0
        latencies.push(dt)
        statusCounts[res.status] = (statusCounts[res.status] || 0) + 1
        if (res.status >= 500) failed++
      } catch {
        failed++
        statusCounts['ERR'] = (statusCounts['ERR'] || 0) + 1
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()))
  const totalMs = performance.now() - startAll

  latencies.sort((a, b) => a - b)
  const avgMs = latencies.reduce((s, v) => s + v, 0) / Math.max(1, latencies.length)
  const p95Ms = latencies[Math.floor(latencies.length * 0.95)] || 0
  const minMs = latencies[0] || 0
  const maxMs = latencies[latencies.length - 1] || 0
  const rps = (TOTAL_USERS / (totalMs / 1000)).toFixed(2)

  return {
    totalRequests: TOTAL_USERS,
    concurrency: CONCURRENCY,
    succeeded: TOTAL_USERS - failed,
    failed,
    durationMs: Number(totalMs.toFixed(1)),
    rps: Number(rps),
    minMs: Number(minMs.toFixed(1)),
    avgMs: Number(avgMs.toFixed(1)),
    p95Ms: Number(p95Ms.toFixed(1)),
    maxMs: Number(maxMs.toFixed(1)),
    statusCounts,
  }
}

async function main() {
  const security = await runLiveSecurityChecks()
  const load = await runLoadTest1000()
  console.log(JSON.stringify({ security, load }, null, 2))
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
