export function preflightResponse() {
    return new Response(null, {
        status: 204,
        headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
            'Access-Control-Max-Age': '86400',
        },
    })
}

export function jsonResponse(
    body: unknown,
    cacheControl: string,
    status = 200
) {
    return Response.json(body, {
        status,
        headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Access-Control-Allow-Origin': '*',
            'Cache-Control': cacheControl,
        },
    })
}

export function errorResponse(status: number, error: string) {
    return jsonResponse({ error }, 'no-store', status)
}
