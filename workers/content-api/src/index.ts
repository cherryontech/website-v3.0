import { cachedResponse } from './cache'
import { errorResponse, preflightResponse } from './response'
import { policyRoutes } from './routes/policies'
import { programStatusRoute } from './routes/program-status'
import { sponsorRoute } from './routes/sponsors'
import { volunteerRoute } from './routes/volunteers'
import type { Env, Route } from './types'

const routes: Record<string, Route> = {
    ...policyRoutes,
    '/api/v1/volunteers': volunteerRoute,
    '/api/v1/sponsors': sponsorRoute,
    '/api/v1/program-status': programStatusRoute,
}

export default {
    async fetch(request: Request, env: Env): Promise<Response> {
        if (request.method === 'OPTIONS') return preflightResponse()

        const url = new URL(request.url)
        const route = routes[url.pathname]
        if (!route) return errorResponse(404, 'Not found')
        if (request.method !== 'GET')
            return errorResponse(405, 'Method not allowed')

        const baseId = env[route.baseVariable]
        if (!env.AIRTABLE_PAT || !baseId) {
            return errorResponse(
                503,
                `${route.service} service is not configured`
            )
        }

        const source = {
            token: env.AIRTABLE_PAT,
            baseId,
            tableName: env[route.tableVariable] || route.defaultTable,
        }
        try {
            return await cachedResponse(
                url,
                route.cachePolicy,
                env.CACHE_TTL_SECONDS,
                () => route.load(source)
            )
        } catch {
            return errorResponse(502, `Unable to load ${route.resource}`)
        }
    },
}
