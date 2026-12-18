import { useState, useEffect } from 'react'
import { assetSrc } from '../../util/assetSrc'
import { systemMessages } from '../../util/systemMessages'

interface FieldsTable {
    sponsorName: string
    logo: string
    activeStatus: string
    websiteLink: string
}

interface SponsorResponse {
    id: string
    sponsorName: string
    logo: string
    activeStatus: string
    websiteLink: string
}

const SponsorList = () => {
    const [records, setRecords] = useState<SponsorResponse[] | null>(null)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        const apiUrl = import.meta.env.PUBLIC_CONTENT_API_URL?.replace(
            /\/$/,
            ''
        )
        if (!apiUrl) {
            setError(
                systemMessages.global_err_fetch_failed.uiCopy.replace(
                    '{content_type}',
                    'sponsor records'
                )
            )
            return
        }

        const controller = new AbortController()

        fetch(`${apiUrl}/api/v1/sponsors`, {
            signal: controller.signal,
        })
            .then((response) => {
                if (!response.ok) throw new Error('Request failed')
                return response.json() as Promise<SponsorResponse[]>
            })
            .then(setRecords)
            .catch((fetchError: unknown) => {
                if (
                    fetchError instanceof DOMException &&
                    fetchError.name === 'AbortError'
                ) {
                    return
                }
                setError(
                    systemMessages.global_err_fetch_failed.uiCopy.replace(
                        '{content_type}',
                        'sponsor records'
                    )
                )
            })

        return () => controller.abort()
    }, [])

    return (
        <>
            <div className="sponsor-list">
                {!records && !error && (
                    <p>{systemMessages.loading_msg_branded}</p>
                )}
                {error && (
                    <div role="alert">
                        <h2>
                            {systemMessages.global_err_fetch_failed.headline}
                        </h2>
                        <p>{error}</p>
                    </div>
                )}
                {records &&
                    records.map((record, index) => {
                        return record.activeStatus === 'Yes' ? (
                            <a
                                className="sponsor"
                                href={`${record.websiteLink}`}
                                target="_blank"
                                aria-label={`${record.sponsorName} logo (website opens in a new tab)`}
                            >
                                <img
                                    src={assetSrc(record.logo)}
                                    alt={`${record.sponsorName} logo image`}
                                />
                            </a>
                        ) : (
                            ''
                        )
                    })}
            </div>
        </>
    )
}

export default SponsorList
