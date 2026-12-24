import { jsonResponse } from './response'
import type { Route } from './types'

export const CACHE_VERSION = '4'

function withCacheVersion(response: Response): Response {
    // Cached responses can have read-only headers.
    const result = new Response(response.body, response)
    result.headers.set('X-Cache-Version', CACHE_VERSION)
    return result
}

export async function cachedResponse(
    url: URL,
    policy: Route['cachePolicy'],
    configuredTtl: string | undefined,
    load: () => Promise<unknown>
): Promise<Response> {
    const cache = (caches as CacheStorage & { default: Cache }).default
    const cacheUrl = new URL(url.pathname, url.origin)
    cacheUrl.searchParams.set('v', CACHE_VERSION)
    const key = new Request(cacheUrl)
    const cached = await cache.match(key)
    if (cached) {
        // Discard older entries that outlive Airtable's temporary logo URLs.
        if (
            policy !== 'sponsors' ||
            cached.headers.get('Cache-Control')?.includes('s-maxage=3600')
        ) {
            return withCacheVersion(cached)
        }
        await cache.delete(key)
    }

    const seconds = Number(configuredTtl)
    const ttl =
        Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 86400
    const cacheControl =
        policy === 'sponsors'
            ? 'public, max-age=3600, s-maxage=3600'
            : `public, max-age=${ttl}`
    const response = jsonResponse(await load(), cacheControl)
    await cache.put(key, response.clone())
    return withCacheVersion(response)
}
