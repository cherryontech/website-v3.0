// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import worker from './index'
import { CACHE_VERSION } from './cache'

const env = {
    AIRTABLE_PAT: 'test-token',
    AIRTABLE_POLICIES_BASE_ID: 'policies',
    AIRTABLE_VOLUNTEERS_BASE_ID: 'people',
    AIRTABLE_SPONSORS_BASE_ID: 'partners',
    AIRTABLE_PROGRAM_STATUS_BASE_ID: 'programs',
}
const airtable = vi.fn<typeof fetch>()
const cache = new Map<string, Response>()

function request(
    path: string,
    overrides: Partial<Parameters<typeof worker.fetch>[1]> = {},
    method = 'GET'
) {
    return worker.fetch(
        new Request('https://content.example/api/v1/' + path, { method }),
        {
            ...env,
            ...overrides,
        }
    )
}

beforeEach(() => {
    airtable.mockReset()
    cache.clear()
    vi.stubGlobal('fetch', airtable)
    vi.stubGlobal('caches', {
        default: {
            match: async (key: Request) => cache.get(key.url)?.clone(),
            put: async (key: Request, value: Response) => {
                cache.set(key.url, value.clone())
            },
            delete: async (key: Request) => cache.delete(key.url),
        },
    })
})

afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
})

describe('Airtable routing', () => {
    const routes = [
        [
            'policies/terms-and-conditions',
            'policies',
            'Terms and Conditions',
            'AIRTABLE_TERMS_AND_CONDITIONS_TABLE_NAME',
        ],
        [
            'policies/privacy-policy',
            'policies',
            'Privacy Policy',
            'AIRTABLE_PRIVACY_POLICY_TABLE_NAME',
        ],
        [
            'policies/code-of-conduct',
            'policies',
            'Code of Conduct',
            'AIRTABLE_CODE_OF_CONDUCT_TABLE_NAME',
        ],
        [
            'volunteers',
            'people',
            'Volunteers',
            'AIRTABLE_VOLUNTEERS_TABLE_NAME',
        ],
        ['sponsors', 'partners', 'Sponsors', 'AIRTABLE_SPONSORS_TABLE_NAME'],
        [
            'program-status',
            'programs',
            'Program Status',
            'AIRTABLE_PROGRAM_STATUS_TABLE_NAME',
        ],
    ]

    it.each(routes)(
        'reads the default table for %s',
        async (path, base, table) => {
            airtable.mockResolvedValueOnce(Response.json({ records: [] }))
            const result = await request(path)
            expect(result.status).toBe(200)
            expect(await result.json()).toEqual(
                base === 'policies' ? { lastUpdated: null, sections: [] } : []
            )
            const [url, init] = airtable.mock.calls[0]
            expect(new URL(String(url)).pathname).toBe(
                '/v0/' + base + '/' + encodeURIComponent(table)
            )
            expect(new Headers(init?.headers).get('Authorization')).toBe(
                'Bearer test-token'
            )
        }
    )

    it.each(routes)(
        'honors the table override for %s',
        async (path, base, table, variable) => {
            airtable.mockResolvedValueOnce(Response.json({ records: [] }))
            const name = table + ' / Archive'
            const result = await request(path, { [variable]: name })
            expect(result.status).toBe(200)
            expect(new URL(String(airtable.mock.calls[0][0])).pathname).toBe(
                '/v0/' + base + '/' + encodeURIComponent(name)
            )
        }
    )
})

it('returns only published policy sections in display order across pages', async () => {
    airtable
        .mockResolvedValueOnce(
            Response.json({
                offset: 'next/page',
                records: [
                    {
                        fields: {
                            Published: true,
                            'Heading Text': 'Details',
                            'Heading Style': 'Heading 2',
                            'Body Copy': 'Second',
                            'Display Order': 2,
                        },
                    },
                    { fields: { 'Body Copy': 'Draft' } },
                ],
            })
        )
        .mockResolvedValueOnce(
            Response.json({
                records: [
                    {
                        fields: {
                            Published: true,
                            'Heading Text': 'Last Updated',
                            'Last Updated': '2026-10-01',
                        },
                    },
                    {
                        fields: {
                            Published: true,
                            'Heading Text': 'Intro',
                            'Body Copy': ' First ',
                            'Display Order': 1,
                        },
                    },
                ],
            })
        )
    const result = await request('policies/privacy-policy')
    expect(await result.json()).toEqual({
        lastUpdated: '2026-10-01',
        sections: [
            {
                heading: 'Intro',
                headingLevel: 2,
                body: 'First',
                displayOrder: 1,
            },
            {
                heading: 'Details',
                headingLevel: 3,
                body: 'Second',
                displayOrder: 2,
            },
        ],
    })
    const pages = airtable.mock.calls.map(
        ([url]) => new URL(String(url)).searchParams
    )
    expect(pages.map((page) => page.get('offset'))).toEqual([null, 'next/page'])
    for (const page of pages)
        expect(page.get('filterByFormula')).toBe('{Published}=TRUE()')
})

it('ignores unversioned responses and reuses fresh data across query strings', async () => {
    const path = 'policies/privacy-policy'
    const url = 'https://content.example/api/v1/' + path
    cache.set(url, Response.json({ lastUpdated: '2025-01-01', sections: [] }))
    airtable.mockResolvedValueOnce(Response.json({ records: [] }))

    const fresh = { lastUpdated: null, sections: [] }
    const initial = await request(path + '?v=1')
    expect(initial.headers.get('X-Cache-Version')).toBe(CACHE_VERSION)
    expect(await initial.json()).toEqual(fresh)
    const cached = await request(path)
    expect(cached.headers.get('X-Cache-Version')).toBe(CACHE_VERSION)
    expect(await cached.json()).toEqual(fresh)
    expect(airtable).toHaveBeenCalledTimes(1)
})

it('reports the active version for entries cached before the header was added', async () => {
    const key = `https://content.example/api/v1/program-status?v=${CACHE_VERSION}`
    const body = [{ programName: 'Cherry Careers', status: 'Open' }]
    cache.set(key, Response.json(body, { headers: { Age: '80000' } }))

    const result = await request('program-status')
    expect(result.headers.get('X-Cache-Version')).toBe(CACHE_VERSION)
    expect(result.headers.get('Age')).toBe('80000')
    expect(await result.json()).toEqual(body)
    expect(airtable).not.toHaveBeenCalled()
})

it('returns only public volunteer fields and reuses the cached response', async () => {
    airtable.mockResolvedValueOnce(
        Response.json({
            records: [
                {
                    fields: {
                        'Full name': 'Sam Lee',
                        'First name': 'Sam',
                        'Last name': 'Lee',
                        Photo: [{ url: 'https://example.org/photo' }],
                        Notes: 'Internal',
                    },
                },
            ],
        })
    )
    const result = await request('volunteers')
    expect(result.headers.get('Cache-Control')).toBe('public, max-age=86400')
    const body = [
        {
            fullName: 'Sam Lee',
            firstName: 'Sam',
            lastName: 'Lee',
            photo: 'https://example.org/photo',
        },
    ]
    expect(await result.json()).toEqual(body)
    expect(await (await request('volunteers')).json()).toEqual(body)
    expect(airtable).toHaveBeenCalledTimes(1)
})

it('replaces old sponsor caches and keeps distinct IDs when sorting identical names', async () => {
    cache.set(
        `https://content.example/api/v1/sponsors?v=${CACHE_VERSION}`,
        Response.json([], {
            headers: { 'Cache-Control': 'public, max-age=86400' },
        })
    )
    const fields = {
        Sponsor: 'Example',
        'Active Status': 'Yes',
        'Website Link': 'https://example.org',
        Logo: [{ url: 'https://example.org/logo' }],
    }
    airtable.mockResolvedValueOnce(
        Response.json({
            records: [
                { id: 'recA', fields: { ...fields, 'Display Order': 2 } },
                { id: 'recB', fields: { ...fields, 'Display Order': 1 } },
            ],
        })
    )
    const result = await request('sponsors', { CACHE_TTL_SECONDS: '604800' })
    expect(result.headers.get('Cache-Control')).toBe(
        'public, max-age=3600, s-maxage=3600'
    )
    const sponsor = {
        sponsorName: 'Example',
        activeStatus: 'Yes',
        websiteLink: 'https://example.org',
        logo: 'https://example.org/logo',
    }
    const body = [
        { ...sponsor, id: 'recB', displayOrder: 1 },
        { ...sponsor, id: 'recA', displayOrder: 2 },
    ]
    expect(await result.json()).toEqual(body)
    expect(await (await request('sponsors')).json()).toEqual(body)
    expect(airtable).toHaveBeenCalledTimes(1)
})

it('returns raw and formatted program dates and honors the configured cache lifetime', async () => {
    airtable.mockResolvedValueOnce(
        Response.json({
            records: [
                {
                    fields: {
                        'Program Name': 'Cherry Careers',
                        'Cohort Name': 'Spring',
                        Status: 'Open',
                        'App Start Date': '2027-01-01',
                        'App End Date': '2027-01-15',
                        'Cohort Start Date': '2027-02-01',
                    },
                },
            ],
        })
    )
    const result = await request('program-status', {
        CACHE_TTL_SECONDS: '604800',
    })
    expect(result.headers.get('Cache-Control')).toBe('public, max-age=604800')
    expect(await result.json()).toEqual([
        {
            programName: 'Cherry Careers',
            cohortName: 'Spring',
            status: 'Open',
            appStartDate: '2027-01-01',
            appEndDate: '2027-01-15',
            cohortStartDate: '2027-02-01',
            cohortEndDate: '',
            formattedAppWindow: 'January 1, 2027 – January 15, 2027',
            formattedCohortDates: 'February 1, 2027',
        },
    ])
})

it.each([
    ['missing', 'GET', {}, 404],
    ['volunteers', 'POST', {}, 405],
    ['sponsors', 'GET', { AIRTABLE_PAT: '' }, 503],
    ['program-status', 'GET', { AIRTABLE_PROGRAM_STATUS_BASE_ID: '' }, 503],
] as const)(
    'rejects %s (%s) before contacting Airtable',
    async (path, method, overrides, status) => {
        const result = await request(path, overrides, method)
        expect(result.status).toBe(status)
        expect(result.headers.get('Cache-Control')).toBe('no-store')
        expect(airtable).not.toHaveBeenCalled()
    }
)

it('does not cache a partial list when the second Airtable page fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    airtable
        .mockResolvedValueOnce(
            Response.json({
                records: [{ fields: { Sponsor: 'Partial' } }],
                offset: 'next',
            })
        )
        .mockResolvedValueOnce(
            new Response('Private upstream error', { status: 429 })
        )
        .mockResolvedValueOnce(Response.json({ records: [] }))
    const result = await request('sponsors')
    expect(result.status).toBe(502)
    expect(result.headers.get('Cache-Control')).toBe('no-store')
    expect(await result.json()).toEqual({
        error: 'Unable to load sponsor records',
    })
    expect(await (await request('sponsors')).json()).toEqual([])
})
