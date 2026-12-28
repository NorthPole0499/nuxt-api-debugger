const SENSITIVE_HEADERS = new Set(['authorization', 'cookie', 'set-cookie'])

export function createApiDebugId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

export function serializeHeaders(headers?: HeadersInit): Record<string, string> {
  const result: Record<string, string> = {}

  for (const [key, value] of new Headers(headers ?? {}).entries()) {
    result[key] = SENSITIVE_HEADERS.has(key.toLowerCase()) ? '***' : value
  }

  return result
}

export function serializeBody(body: unknown): unknown {
  if (body == null) return body

  if (typeof body === 'string') {
    try {
      return JSON.parse(body)
    }
    catch {
      return body
    }
  }

  if (typeof FormData !== 'undefined' && body instanceof FormData) {
    return Object.fromEntries(body.entries())
  }

  if (typeof Blob !== 'undefined' && body instanceof Blob) {
    return `[Blob ${body.size} bytes]`
  }

  if (body instanceof ArrayBuffer) {
    return `[ArrayBuffer ${body.byteLength} bytes]`
  }

  if (ArrayBuffer.isView(body)) {
    return `[${body.constructor.name} ${body.byteLength} bytes]`
  }

  try {
    return JSON.parse(JSON.stringify(body))
  }
  catch {
    return String(body)
  }
}

export function serializeError(error: unknown): string {
  if (error instanceof Error) return error.message
  if (typeof error === 'string') return error

  try {
    return JSON.stringify(error)
  }
  catch {
    return String(error)
  }
}

export function resolveRequestUrl(
  url: unknown,
  query?: Record<string, unknown>,
  request?: unknown,
): string {
  let resolved: string

  if (typeof request === 'string' && request) {
    resolved = request
  }
  else if (typeof Request !== 'undefined' && request instanceof Request) {
    resolved = request.url
  }
  else if (typeof url === 'string') {
    resolved = url
  }
  else if (typeof Request !== 'undefined' && url instanceof Request) {
    resolved = url.url
  }
  else {
    resolved = String(url ?? '')
  }

  if (!query || resolved.includes('?')) return resolved

  const search = new URLSearchParams()

  for (const [key, value] of Object.entries(query)) {
    if (value == null) continue
    search.set(key, String(value))
  }

  const queryString = search.toString()
  return queryString ? `${resolved}?${queryString}` : resolved
}
