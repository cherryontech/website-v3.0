//About Page Wranger

interface Env {
    AIRTABLE_PAT: string
    AIRTABLE_POLICIES_BASE_ID?: string
    AIRTABLE_TABLE_NAME?: string
    AIRTABLE_VOLUNTEERS_BASE_ID?: string
    AIRTABLE_VOLUNTEERS_TABLE_NAME?: string
    AIRTABLE_SPONSORS_BASE_ID?: string
    AIRTABLE_SPONSORS_TABLE_NAME?: string
    AIRTABLE_PROGRAM_STATUS_BASE_ID?: string
    AIRTABLE_PROGRAM_STATUS_TABLE_NAME?: string
    CACHE_TTL_SECONDS?: string
}

// Paste each Airtable field ID once. Field IDs are unique per table, so the
// three policy tables each have their own set even when the column names match.
// The fields[] lists, filters, and sorts below read these values.
type PolicyFieldIds = {
    headingText: string // Heading Text
    headingStyle: string // Heading Style
    bodyCopy: string // Body Copy
    published: string // Published
    displayOrder: string // Display Order
    lastUpdated: string // Last Updated
}

const policyFieldIdsByTable: Record<string, PolicyFieldIds> = {
    'Terms and Conditions': {
        headingText: 'fld9fpIFMawPZtio7',
        headingStyle: 'fldDE8W704RV4j7H6',
        bodyCopy: 'fldBqGSsDOy9j6RAD',
        published: 'fldVtmXxap17T7Anj',
        displayOrder: 'fldbh9tbC9WhlbI59',
        lastUpdated: 'fld7riOJdbrHVZn3V',
    },
    'Privacy Policy': {
        headingText: 'fld7WIvoy1iYO81jH',
        headingStyle: 'fldBlrJQMVD4TYQCG',
        bodyCopy: 'fldz7ZFbpFki8LAvd',
        published: 'fldTaFKgWgNgIMjiT',
        displayOrder: 'fld9YsgUo0IqaQr0J',
        lastUpdated: 'fld58BBsZ2dQKE6Yv',
    },
    'Code of Conduct': {
        headingText: 'fldu5YOCOomvnCu8q',
        headingStyle: 'fldYuH242iHBssjrp',
        bodyCopy: 'fldWgfYpF2oPHf3kW',
        published: 'fldgjV3ucDRNhgM7C',
        displayOrder: 'fldw7Iz8EnMXJkUPs',
        lastUpdated: 'fldshRUGfphnj8zNe',
    },
}

const volunteerFieldIds = {
    fullName: 'fldoHOBvtvwnkXuh1', // Full name
    photo: 'fldQ8Is3mQQo8dQti', // Photo
    firstName: 'fldkCb78T8EvVU5hE', // First name
    lastName: 'fldjfyfBYSk0bhiAs', // Last name
} as const

const sponsorFieldIds = {
    sponsorName: 'fldGQIk3jCsKT3HYP', // Sponsor Name
    logo: 'fldhw8cZs3m08W8u2', // Logo
    activeStatus: 'fldCXntngKgAxAL1X', // Active Status
    websiteLink: 'fldVQ4c314VzMAw2x', // Website Link
    displayOrder: 'fldEALWm5u1kTeUOu', // Display Order
} as const

const programStatusFieldIds = {
    programName: 'fldGQIk3jCsKT3HYP', // Program Name
    cohortName: 'fldhw8cZs3m08W8u2', // Cohort Name
    status: 'fldCXntngKgAxAL1X', // Status
    appStartDate: 'fldLjtcSfEOrEePK3', // App Start Date
    appEndDate: 'fldx7O7n3i2nbj6F4', // App End Date
    cohortStartDate: 'fldmekk500J0Gx3B2', // Cohort Start Date
    cohortEndDate: 'fldBfSEpmB2l3JobW', // Cohort End Date
} as const

interface AirtableRecord {
    fields: Record<string, string | number | boolean | undefined>
}

interface AirtableResponse {
    records?: AirtableRecord[]
    offset?: string
}

interface AirtableVolunteerRecord {
    fields: {
        [volunteerFieldIds.fullName]?: string
        [volunteerFieldIds.photo]?: Array<{ url?: string }>
        [volunteerFieldIds.firstName]?: string
        [volunteerFieldIds.lastName]?: string
    }
}

interface AirtableVolunteersResponse {
    records?: AirtableVolunteerRecord[]
    offset?: string
}

interface AirtableSponsorRecord {
    fields: {
        [sponsorFieldIds.sponsorName]?: string
        [sponsorFieldIds.logo]?: Array<{ url?: string }>
        [sponsorFieldIds.activeStatus]?: string
        [sponsorFieldIds.websiteLink]?: string
        [sponsorFieldIds.displayOrder]?: number
    }
}

interface AirtableProgramStatusRecord {
    fields: {
        [programStatusFieldIds.programName]?: string
        [programStatusFieldIds.cohortName]?: string
        [programStatusFieldIds.status]?: string
        [programStatusFieldIds.appStartDate]?: string
        [programStatusFieldIds.appEndDate]?: string
        [programStatusFieldIds.cohortStartDate]?: string
        [programStatusFieldIds.cohortEndDate]?: string
    }
}

interface AirtableProgramStatusResponse {
    records?: AirtableProgramStatusRecord[]
    offset?: string
}

interface AirtableSponsorsResponse {
    records?: AirtableSponsorRecord[]
    offset?: string
}

interface TermsSection {
    heading?: string
    headingLevel: 2 | 3
    body: string
    displayOrder: number
}

const policyEndpoints: Record<string, string> = {
    '/api/v1/policies/terms-and-conditions': 'Terms and Conditions',
    '/api/v1/policies/privacy-policy': 'Privacy Policy',
    '/api/v1/policies/code-of-conduct': 'Code of Conduct',
}
const volunteersEndpointPath = '/api/v1/volunteers'
const volunteerFields = Object.values(volunteerFieldIds)

const sponsorsEndpointPath = '/api/v1/sponsors'
const sponsorFields = Object.values(sponsorFieldIds)

const programStatusEndpointPath = '/api/v1/program-status'
const programStatusFields = Object.values(programStatusFieldIds)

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
    const tableFieldIds = policyFieldIdsByTable[tableName]
    if (!tableFieldIds) {
        throw new Error(`No field IDs configured for ${tableName}`)
    }

    let offset: string | undefined
    const records: AirtableRecord[] = []

    do {
        const url = new URL(
            `https://api.airtable.com/v0/${env.AIRTABLE_POLICIES_BASE_ID}/${encodeURIComponent(tableName)}`
        )
        url.searchParams.set('returnFieldsByFieldId', 'true')
        url.searchParams.set(
            'filterByFormula',
            `{${tableFieldIds.published}}=TRUE()`
        )
        url.searchParams.set('pageSize', '100')
        url.searchParams.set('sort[0][field]', tableFieldIds.displayOrder)
        url.searchParams.set('sort[0][direction]', 'asc')
        for (const field of Object.values(tableFieldIds)) {
            url.searchParams.append('fields[]', field)
        }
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

    return records.filter(
        (record) => record.fields[tableFieldIds.published] === true
    )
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
        url.searchParams.set('returnFieldsByFieldId', 'true')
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
        fullName: recordFields[volunteerFieldIds.fullName] ?? '',
        photo: recordFields[volunteerFieldIds.photo]?.[0]?.url ?? '',
        firstName: recordFields[volunteerFieldIds.firstName] ?? '',
        lastName: recordFields[volunteerFieldIds.lastName] ?? '',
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
        url.searchParams.set('returnFieldsByFieldId', 'true')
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
        url.searchParams.set('returnFieldsByFieldId', 'true')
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
        programName: recordFields[programStatusFieldIds.programName] ?? '',
        cohortName: recordFields[programStatusFieldIds.cohortName] ?? '',
        status: recordFields[programStatusFieldIds.status] ?? '',
        appStartDate: recordFields[programStatusFieldIds.appStartDate] ?? '',
        appEndDate: recordFields[programStatusFieldIds.appEndDate] ?? '',
        cohortStartDate:
            recordFields[programStatusFieldIds.cohortStartDate] ?? '',
        cohortEndDate: recordFields[programStatusFieldIds.cohortEndDate] ?? '',
        formattedCohortDates: formatDateRange(
            recordFields[programStatusFieldIds.cohortStartDate],
            recordFields[programStatusFieldIds.cohortEndDate]
        ),
        formattedAppWindow: formatDateRange(
            recordFields[programStatusFieldIds.appStartDate],
            recordFields[programStatusFieldIds.appEndDate]
        ),
    }))
}

function toSponsorsPayload(records: AirtableSponsorRecord[]) {
    return records
        .map(({ fields: recordFields }) => ({
            sponsorName: recordFields[sponsorFieldIds.sponsorName] ?? '',
            logo: recordFields[sponsorFieldIds.logo]?.[0]?.url ?? '',
            activeStatus: recordFields[sponsorFieldIds.activeStatus] ?? '',
            websiteLink: recordFields[sponsorFieldIds.websiteLink] ?? '',
            displayOrder: recordFields[sponsorFieldIds.displayOrder] ?? 0,
        }))
        .sort((left, right) => left.displayOrder - right.displayOrder)
}

function readPolicyString(
    recordFields: AirtableRecord['fields'],
    fieldId: string
) {
    const value = recordFields[fieldId]
    return typeof value === 'string' ? value : undefined
}

function readPolicyNumber(
    recordFields: AirtableRecord['fields'],
    fieldId: string
) {
    const value = recordFields[fieldId]
    return typeof value === 'number' ? value : 0
}

function toPolicyPayload(records: AirtableRecord[], fieldIds: PolicyFieldIds) {
    let lastUpdated: string | null = null
    const sections: TermsSection[] = []

    for (const record of records) {
        const { fields: recordFields } = record
        const heading = readPolicyString(
            recordFields,
            fieldIds.headingText
        )?.trim()

        if (heading?.toLowerCase() === 'last updated') {
            lastUpdated =
                readPolicyString(recordFields, fieldIds.lastUpdated) ?? null
            continue
        }

        const body =
            readPolicyString(recordFields, fieldIds.bodyCopy)?.trim() ?? ''
        if (!body) continue

        sections.push({
            heading: heading || undefined,
            headingLevel:
                readPolicyString(recordFields, fieldIds.headingStyle) ===
                'Heading 2'
                    ? 3
                    : 2,
            body,
            displayOrder: readPolicyNumber(recordFields, fieldIds.displayOrder),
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
        const policyTableName = policyEndpoints[url.pathname]

        if (
            !policyTableName &&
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
                url.pathname === '/api/v1/policies/terms-and-conditions' &&
                env.AIRTABLE_TABLE_NAME
                    ? env.AIRTABLE_TABLE_NAME
                    : policyTableName
            const policyFieldIds = policyTable
                ? policyFieldIdsByTable[policyTable]
                : undefined
            const payload = isProgramStatusEndpoint
                ? toProgramStatusPayload(await fetchProgramStatusRecords(env))
                : isSponsorsEndpoint
                  ? toSponsorsPayload(await fetchSponsorRecords(env))
                  : isVolunteersEndpoint
                    ? toVolunteersPayload(await fetchVolunteerRecords(env))
                    : policyTable && policyFieldIds
                      ? toPolicyPayload(
                            await fetchPublishedRecords(env, policyTable),
                            policyFieldIds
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
                    : policyTableName
            return jsonResponse(
                { error: `Unable to load ${resourceName}` },
                502,
                false
            )
        }
    },
}
