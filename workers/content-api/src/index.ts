interface Env {
    AIRTABLE_PAT: string
    AIRTABLE_POLICIES_BASE_ID?: string
    AIRTABLE_TERMS_AND_CONDITIONS_TABLE_NAME?: string
    AIRTABLE_PRIVACY_POLICY_TABLE_NAME?: string
    AIRTABLE_CODE_OF_CONDUCT_TABLE_NAME?: string
    AIRTABLE_VOLUNTEERS_BASE_ID?: string
    AIRTABLE_VOLUNTEERS_TABLE_NAME?: string
    AIRTABLE_SPONSORS_BASE_ID?: string
    AIRTABLE_SPONSORS_TABLE_NAME?: string
    AIRTABLE_PROGRAM_STATUS_BASE_ID?: string
    AIRTABLE_PROGRAM_STATUS_TABLE_NAME?: string
    CACHE_TTL_SECONDS?: string
}

interface AirtableRecord {
    fields: {
        'Heading Text'?: string
        'Heading Style'?: string
        'Body Copy'?: string
        Published?: boolean
        'Display Order'?: number
        'Last Updated'?: string
    }
}

interface AirtableResponse {
    records?: AirtableRecord[]
    offset?: string
}

interface AirtableVolunteerRecord {
    fields: {
        'Full name'?: string
        Photo?: Array<{ url?: string }>
        'First name'?: string
        'Last name'?: string
    }
}

interface AirtableVolunteersResponse {
    records?: AirtableVolunteerRecord[]
    offset?: string
}

interface AirtableSponsorRecord {
    id: string
    fields: {
        Sponsor?: string
        Logo?: Array<{ url?: string }>
        'Active Status'?: string
        'Website Link'?: string
        'Display Order'?: number
    }
}

interface AirtableSponsorsResponse {
    records?: AirtableSponsorRecord[]
    offset?: string
}

interface AirtableProgramStatusRecord {
    fields: {
        'Program Name'?: string
        'Cohort Name'?: string
        Status?: string
        'App Start Date'?: string
        'App End Date'?: string
        'Cohort Start Date'?: string
        'Cohort End Date'?: string
    }
}

interface AirtableProgramStatusResponse {
    records?: AirtableProgramStatusRecord[]
    offset?: string
}

interface TermsSection {
    heading?: string
    headingLevel: 2 | 3
    body: string
    displayOrder: number
}

const policyEndpoints: Record<
    string,
    { name: string; tableVariable: keyof Env }
> = {
    '/api/v1/policies/terms-and-conditions': {
        name: 'Terms and Conditions',
        tableVariable: 'AIRTABLE_TERMS_AND_CONDITIONS_TABLE_NAME',
    },
    '/api/v1/policies/privacy-policy': {
        name: 'Privacy Policy',
        tableVariable: 'AIRTABLE_PRIVACY_POLICY_TABLE_NAME',
    },
    '/api/v1/policies/code-of-conduct': {
        name: 'Code of Conduct',
        tableVariable: 'AIRTABLE_CODE_OF_CONDUCT_TABLE_NAME',
    },
}
const volunteersEndpointPath = '/api/v1/volunteers'
const fields = [
    'Heading Text',
    'Heading Style',
    'Body Copy',
    'Published',
    'Display Order',
    'Last Updated',
]
const volunteerFields = ['Full name', 'Photo', 'First name', 'Last name']

const sponsorsEndpointPath = '/api/v1/sponsors'
const sponsorFields = [
    'Sponsor',
    'Logo',
    'Active Status',
    'Website Link',
    'Display Order',
]

const programStatusEndpointPath = '/api/v1/program-status'
const programStatusFields = [
    'Program Name',
    'Cohort Name',
    'Status',
    'App Start Date',
    'App End Date',
    'Cohort Start Date',
    'Cohort End Date',
]

const jsonHeaders = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
}

const jsonResponse = (
    body: unknown,
    status = 200,
    cache = true,
    cacheTtlSeconds = 86400
) =>
    Response.json(body, {
        status,
        headers: {
            ...jsonHeaders,
            'Cache-Control': cache
                ? `public, max-age=${cacheTtlSeconds}`
                : 'no-store',
        },
    })

async function fetchPublishedRecords(
    env: Env,
    tableName: string
): Promise<AirtableRecord[]> {
    let offset: string | undefined
    const records: AirtableRecord[] = []

    do {
        const url = new URL(
            `https://api.airtable.com/v0/${env.AIRTABLE_POLICIES_BASE_ID}/${encodeURIComponent(tableName)}`
        )
        url.searchParams.set('filterByFormula', '{Published}=TRUE()')
        url.searchParams.set('pageSize', '100')
        url.searchParams.set('sort[0][field]', 'Display Order')
        url.searchParams.set('sort[0][direction]', 'asc')
        for (const field of fields) url.searchParams.append('fields[]', field)
        if (offset) url.searchParams.set('offset', offset)

        const response = await fetch(url, {
            headers: { Authorization: `Bearer ${env.AIRTABLE_PAT}` },
        })

        if (!response.ok) {
            console.error(
                'Airtable request failed with status',
                response.status
            )
            throw new Error('Unable to load policy content')
        }

        const data = (await response.json()) as AirtableResponse
        records.push(...(data.records ?? []))
        offset = data.offset
    } while (offset)

    return records.filter((record) => record.fields.Published === true)
}

async function fetchVolunteerRecords(
    env: Env
): Promise<AirtableVolunteerRecord[]> {
    const baseId = env.AIRTABLE_VOLUNTEERS_BASE_ID
    if (!baseId) throw new Error('Volunteer base is not configured')

    const tableName = env.AIRTABLE_VOLUNTEERS_TABLE_NAME || 'Volunteers'
    let offset: string | undefined
    const records: AirtableVolunteerRecord[] = []

    do {
        const url = new URL(
            `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(tableName)}`
        )
        url.searchParams.set('pageSize', '100')
        for (const field of volunteerFields)
            url.searchParams.append('fields[]', field)
        if (offset) url.searchParams.set('offset', offset)

        const response = await fetch(url, {
            headers: { Authorization: `Bearer ${env.AIRTABLE_PAT}` },
        })
        if (!response.ok) {
            console.error(
                'Airtable volunteer request failed with status',
                response.status
            )
            throw new Error('Unable to load volunteer records')
        }

        const data = (await response.json()) as AirtableVolunteersResponse
        records.push(...(data.records ?? []))
        offset = data.offset
    } while (offset)

    return records
}

function toVolunteersPayload(records: AirtableVolunteerRecord[]) {
    return records.map(({ fields: recordFields }) => ({
        fullName: recordFields['Full name'] ?? '',
        photo: recordFields.Photo?.[0]?.url ?? '',
        firstName: recordFields['First name'] ?? '',
        lastName: recordFields['Last name'] ?? '',
    }))
}

async function fetchSponsorRecords(env: Env): Promise<AirtableSponsorRecord[]> {
    const baseId = env.AIRTABLE_SPONSORS_BASE_ID
    if (!baseId) throw new Error('Sponsor base is not configured')

    const tableName = env.AIRTABLE_SPONSORS_TABLE_NAME || 'Sponsors'
    let offset: string | undefined
    const records: AirtableSponsorRecord[] = []

    do {
        const url = new URL(
            `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(tableName)}`
        )
        url.searchParams.set('pageSize', '100')
        for (const field of sponsorFields)
            url.searchParams.append('fields[]', field)
        if (offset) url.searchParams.set('offset', offset)

        const response = await fetch(url, {
            headers: { Authorization: `Bearer ${env.AIRTABLE_PAT}` },
        })
        if (!response.ok) {
            console.error(
                'Airtable sponsor request failed with status',
                response.status
            )
            throw new Error('Unable to load sponsor records')
        }

        const data = (await response.json()) as AirtableSponsorsResponse
        records.push(...(data.records ?? []))
        offset = data.offset
    } while (offset)

    return records
}

function formatAirtableDate(value?: string) {
    if (!value) return ''
    const parsedDate = new Date(`${value.slice(0, 10)}T00:00:00Z`)
    if (Number.isNaN(parsedDate.getTime())) return value

    return new Intl.DateTimeFormat('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
        timeZone: 'UTC',
    }).format(parsedDate)
}

function formatDateRange(start?: string, end?: string) {
    const formattedStart = formatAirtableDate(start)
    const formattedEnd = formatAirtableDate(end)
    if (formattedStart && formattedEnd) {
        return `${formattedStart} – ${formattedEnd}`
    }
    return formattedStart || formattedEnd
}

async function fetchProgramStatusRecords(
    env: Env
): Promise<AirtableProgramStatusRecord[]> {
    const baseId = env.AIRTABLE_PROGRAM_STATUS_BASE_ID
    if (!baseId) throw new Error('Program status base is not configured')

    const tableName = env.AIRTABLE_PROGRAM_STATUS_TABLE_NAME || 'Program Status'
    let offset: string | undefined
    const records: AirtableProgramStatusRecord[] = []

    do {
        const url = new URL(
            `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(tableName)}`
        )
        url.searchParams.set('pageSize', '100')
        for (const field of programStatusFields)
            url.searchParams.append('fields[]', field)
        if (offset) url.searchParams.set('offset', offset)

        const response = await fetch(url, {
            headers: { Authorization: `Bearer ${env.AIRTABLE_PAT}` },
        })
        if (!response.ok) {
            console.error(
                'Airtable program status request failed with status',
                response.status
            )
            throw new Error('Unable to load program status records')
        }

        const data = (await response.json()) as AirtableProgramStatusResponse
        records.push(...(data.records ?? []))
        offset = data.offset
    } while (offset)

    return records
}

function toProgramStatusPayload(records: AirtableProgramStatusRecord[]) {
    return records.map(({ fields: recordFields }) => ({
        programName: recordFields['Program Name'] ?? '',
        cohortName: recordFields['Cohort Name'] ?? '',
        status: recordFields.Status ?? '',
        appStartDate: recordFields['App Start Date'] ?? '',
        appEndDate: recordFields['App End Date'] ?? '',
        cohortStartDate: recordFields['Cohort Start Date'] ?? '',
        cohortEndDate: recordFields['Cohort End Date'] ?? '',
        formattedCohortDates: formatDateRange(
            recordFields['Cohort Start Date'],
            recordFields['Cohort End Date']
        ),
        formattedAppWindow: formatDateRange(
            recordFields['App Start Date'],
            recordFields['App End Date']
        ),
    }))
}

function toSponsorsPayload(records: AirtableSponsorRecord[]) {
    return records
        .map(({ id, fields: recordFields }) => ({
            id,
            sponsorName: recordFields['Sponsor'] ?? '',
            logo: recordFields.Logo?.[0]?.url ?? '',
            activeStatus: recordFields['Active Status'] ?? '',
            websiteLink: recordFields['Website Link'] ?? '',
            displayOrder: recordFields['Display Order'] ?? 0,
        }))
        .sort((left, right) => left.displayOrder - right.displayOrder)
}

function toPolicyPayload(records: AirtableRecord[]) {
    let lastUpdated: string | null = null
    const sections: TermsSection[] = []

    for (const record of records) {
        const { fields: recordFields } = record
        const heading = recordFields['Heading Text']?.trim()

        if (heading?.toLowerCase() === 'last updated') {
            lastUpdated = recordFields['Last Updated'] ?? null
            continue
        }

        const body = recordFields['Body Copy']?.trim() ?? ''
        if (!body) continue

        sections.push({
            heading: heading || undefined,
            headingLevel: recordFields['Heading Style'] === 'Heading 2' ? 3 : 2,
            body,
            displayOrder: recordFields['Display Order'] ?? 0,
        })
    }

    sections.sort((left, right) => left.displayOrder - right.displayOrder)

    return { lastUpdated, sections }
}

export default {
    async fetch(request: Request, env: Env): Promise<Response> {
        const url = new URL(request.url)

        if (request.method === 'OPTIONS') {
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

        const isVolunteersEndpoint = url.pathname === volunteersEndpointPath
        const isSponsorsEndpoint = url.pathname === sponsorsEndpointPath
        const isProgramStatusEndpoint =
            url.pathname === programStatusEndpointPath
        const policy = policyEndpoints[url.pathname]

        if (
            !policy &&
            !isVolunteersEndpoint &&
            !isSponsorsEndpoint &&
            !isProgramStatusEndpoint
        ) {
            return jsonResponse({ error: 'Not found' }, 404, false)
        }

        if (request.method !== 'GET') {
            return jsonResponse({ error: 'Method not allowed' }, 405, false)
        }

        const missingBaseId = isProgramStatusEndpoint
            ? !env.AIRTABLE_PROGRAM_STATUS_BASE_ID
            : isSponsorsEndpoint
              ? !env.AIRTABLE_SPONSORS_BASE_ID
              : isVolunteersEndpoint
                ? !env.AIRTABLE_VOLUNTEERS_BASE_ID
                : !env.AIRTABLE_POLICIES_BASE_ID
        const serviceName = isProgramStatusEndpoint
            ? 'Program status'
            : isSponsorsEndpoint
              ? 'Sponsor'
              : isVolunteersEndpoint
                ? 'Volunteer'
                : 'Policy'

        if (!env.AIRTABLE_PAT || missingBaseId) {
            return jsonResponse(
                { error: `${serviceName} service is not configured` },
                503,
                false
            )
        }

        const cache = caches.default
        // Production defaults to one day; the local dev script overrides this to one week.
        const configuredCacheTtl = Number(env.CACHE_TTL_SECONDS)
        const cacheTtlSeconds =
            Number.isFinite(configuredCacheTtl) && configuredCacheTtl > 0
                ? Math.floor(configuredCacheTtl)
                : 86400
        const cacheKey = new Request(new URL(url.pathname, url.origin), {
            method: 'GET',
        })
        const cached = await cache.match(cacheKey)
        if (cached) {
            const sponsorCacheControl =
                cached.headers.get('Cache-Control') ?? ''
            // Sponsor logo URLs expire about two hours after Airtable creates
            // them. Entries saved with only max-age keep serving those URLs
            // for a day or a week, so replace them on the next request.
            if (
                !isSponsorsEndpoint ||
                sponsorCacheControl.includes('s-maxage=3600')
            ) {
                return cached
            }
            await cache.delete(cacheKey)
        }

        try {
            const policyTable =
                policy && (env[policy.tableVariable] || policy.name)
            const payload = isProgramStatusEndpoint
                ? toProgramStatusPayload(await fetchProgramStatusRecords(env))
                : isSponsorsEndpoint
                  ? toSponsorsPayload(await fetchSponsorRecords(env))
                  : isVolunteersEndpoint
                    ? toVolunteersPayload(await fetchVolunteerRecords(env))
                    : policyTable
                      ? toPolicyPayload(
                            await fetchPublishedRecords(env, policyTable)
                        )
                      : null
            if (!payload) {
                return jsonResponse(
                    { error: 'Unable to load policy content' },
                    502,
                    false
                )
            }
            const responseCacheTtl = isSponsorsEndpoint ? 3600 : cacheTtlSeconds
            const response = jsonResponse(payload, 200, true, responseCacheTtl)
            if (isSponsorsEndpoint) {
                response.headers.set(
                    'Cache-Control',
                    'public, max-age=3600, s-maxage=3600'
                )
            }
            await cache.put(cacheKey, response.clone())
            return response
        } catch {
            const resourceName = isProgramStatusEndpoint
                ? 'program status records'
                : isSponsorsEndpoint
                  ? 'sponsor records'
                  : isVolunteersEndpoint
                    ? 'volunteer records'
                    : policy.name
            return jsonResponse(
                { error: `Unable to load ${resourceName}` },
                502,
                false
            )
        }
    },
}
