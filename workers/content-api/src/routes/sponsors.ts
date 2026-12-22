import { fetchRecords } from '../airtable'
import type { Route } from '../types'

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

const sponsorFields = [
    'Sponsor',
    'Logo',
    'Active Status',
    'Website Link',
    'Display Order',
] as const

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

export const sponsorRoute: Route = {
    service: 'Sponsor',
    resource: 'sponsor records',
    baseVariable: 'AIRTABLE_SPONSORS_BASE_ID',
    tableVariable: 'AIRTABLE_SPONSORS_TABLE_NAME',
    defaultTable: 'Sponsors',
    cachePolicy: 'sponsors',
    async load(source) {
        const records = await fetchRecords<AirtableSponsorRecord>(
            source,
            sponsorFields
        )
        return toSponsorsPayload(records)
    },
}
