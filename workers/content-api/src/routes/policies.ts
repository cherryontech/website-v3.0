import { fetchRecords } from '../airtable'
import type { Route } from '../types'

interface AirtablePolicyRecord {
    fields: {
        'Heading Text'?: string
        'Heading Style'?: string
        'Body Copy'?: string
        Published?: boolean
        'Display Order'?: number
        'Last Updated'?: string
    }
}

interface PolicySection {
    heading?: string
    headingLevel: 2 | 3
    body: string
    displayOrder: number
}

const fields = [
    'Heading Text',
    'Heading Style',
    'Body Copy',
    'Published',
    'Display Order',
    'Last Updated',
] as const

function toPolicyPayload(records: AirtablePolicyRecord[]) {
    let lastUpdated: string | null = null
    const sections: PolicySection[] = []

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

function policyRoute(
    name: string,
    tableVariable: Route['tableVariable']
): Route {
    return {
        service: 'Policy',
        resource: name,
        baseVariable: 'AIRTABLE_POLICIES_BASE_ID',
        tableVariable,
        defaultTable: name,
        async load(source) {
            const records = await fetchRecords<AirtablePolicyRecord>(
                source,
                fields,
                {
                    filterByFormula: '{Published}=TRUE()',
                    'sort[0][field]': 'Display Order',
                    'sort[0][direction]': 'asc',
                }
            )
            return toPolicyPayload(
                records.filter((record) => record.fields.Published === true)
            )
        },
    }
}

export const policyRoutes = {
    '/api/v1/policies/terms-and-conditions': policyRoute(
        'Terms and Conditions',
        'AIRTABLE_TERMS_AND_CONDITIONS_TABLE_NAME'
    ),
    '/api/v1/policies/privacy-policy': policyRoute(
        'Privacy Policy',
        'AIRTABLE_PRIVACY_POLICY_TABLE_NAME'
    ),
    '/api/v1/policies/code-of-conduct': policyRoute(
        'Code of Conduct',
        'AIRTABLE_CODE_OF_CONDUCT_TABLE_NAME'
    ),
}
