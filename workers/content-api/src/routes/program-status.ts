import { fetchRecords } from '../airtable'
import type { Route } from '../types'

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

const programStatusFields = [
    'Program Name',
    'Cohort Name',
    'Status',
    'App Start Date',
    'App End Date',
    'Cohort Start Date',
    'Cohort End Date',
] as const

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

export const programStatusRoute: Route = {
    service: 'Program status',
    resource: 'program status records',
    baseVariable: 'AIRTABLE_PROGRAM_STATUS_BASE_ID',
    tableVariable: 'AIRTABLE_PROGRAM_STATUS_TABLE_NAME',
    defaultTable: 'Program Status',

    async load(source) {
        const records = await fetchRecords<AirtableProgramStatusRecord>(
            source,
            programStatusFields
        )
        return toProgramStatusPayload(records)
    },
}
