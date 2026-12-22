import type { AirtableSource } from './types'

interface AirtablePage<T> {
    records?: T[]
    offset?: string
}

export async function fetchRecords<T extends { fields: object }>(
    { token, baseId, tableName }: AirtableSource,
    fields: readonly (keyof T['fields'] & string)[],
    params: Record<string, string> = {}
): Promise<T[]> {
    const records: T[] = []
    let offset: string | undefined
    do {
        const url = new URL(
            `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(tableName)}`
        )
        url.search = new URLSearchParams(params).toString()
        url.searchParams.set('pageSize', '100')
        for (const field of fields) url.searchParams.append('fields[]', field)
        if (offset) url.searchParams.set('offset', offset)

        const response = await fetch(url, {
            headers: { Authorization: `Bearer ${token}` },
        })
        if (!response.ok) {
            console.error(
                'Airtable request failed with status',
                response.status
            )
            throw new Error('Unable to load Airtable records')
        }
        const data = (await response.json()) as AirtablePage<T>
        records.push(...(data.records ?? []))
        offset = data.offset
    } while (offset)

    return records
}
