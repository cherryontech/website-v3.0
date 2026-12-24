import { fetchRecords } from '../airtable'
import type { Route } from '../types'

interface AirtableVolunteerRecord {
    fields: {
        'Volunteer Type'?: string
        Focus?: string
    }
}

const volunteerFields = ['Volunteer Type', 'Focus'] as const

function toVolunteersPayload(records: AirtableVolunteerRecord[]) {
    return records.map(({ fields: recordFields }) => ({
        volunteerType: recordFields['Volunteer Type'] ?? '',
        focus: recordFields.Focus ?? '',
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
