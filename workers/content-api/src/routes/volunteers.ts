import { fetchRecords } from '../airtable'
import type { Route } from '../types'

interface AirtableVolunteerRecord {
    fields: {
        'Full name'?: string
        Photo?: Array<{ url?: string }>
        'First name'?: string
        'Last name'?: string
    }
}

const volunteerFields = [
    'Full name',
    'Photo',
    'First name',
    'Last name',
] as const

function toVolunteersPayload(records: AirtableVolunteerRecord[]) {
    return records.map(({ fields: recordFields }) => ({
        fullName: recordFields['Full name'] ?? '',
        photo: recordFields.Photo?.[0]?.url ?? '',
        firstName: recordFields['First name'] ?? '',
        lastName: recordFields['Last name'] ?? '',
    }))
}

export const volunteerRoute: Route = {
    service: 'Volunteer',
    resource: 'volunteer records',
    baseVariable: 'AIRTABLE_VOLUNTEERS_BASE_ID',
    tableVariable: 'AIRTABLE_VOLUNTEERS_TABLE_NAME',
    defaultTable: 'Volunteers',

    async load(source) {
        const records = await fetchRecords<AirtableVolunteerRecord>(
            source,
            volunteerFields
        )
        return toVolunteersPayload(records)
    },
}
