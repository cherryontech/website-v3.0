export interface Env {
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

export interface AirtableSource {
    token: string
    baseId: string
    tableName: string
}

export interface Route {
    service: string
    resource: string
    baseVariable: Extract<keyof Env, `AIRTABLE_${string}_BASE_ID`>
    tableVariable: Extract<keyof Env, `AIRTABLE_${string}_TABLE_NAME`>
    defaultTable: string
    cachePolicy?: 'sponsors'
    load: (source: AirtableSource) => Promise<unknown>
}
