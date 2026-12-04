import { useState, useEffect } from 'react'
import { assetSrc } from '../../util/assetSrc'

const systemMessages = {
    loading_msg_branded: 'Cherry-picking the goods...🍒',
    global_err_fetch_failed: {
        headline: 'Temporarily unavailable.',
        uiCopy: 'Unable to fetch {content_type} right now.',
    },
}

interface FieldsTable {
    sponsorName: string
    logo: string
    activeStatus: string
    websiteLink: string
}

interface SponsorResponse {
    id: string
    fields: FieldsTable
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

    //placeholder for fetching sponor records

    return (
        <>
            <div className="sponsor-list">
                {records &&
                    records.map((record, index) => {
                        return (
                            <div className="sponsor" key={index}>
                                <a
                                    href={`${record.fields['Website Link']}`}
                                    target="_blank"
                                    aria-label={`${record.fields['Sponsor Name']} logo (website opens in a new tab)`}
                                >
                                    <img
                                        src={assetSrc(
                                            record.fields.Logo[0].thumbnails
                                                .large.url
                                        )}
                                        alt={`${record.fields['Sponsor Name']} logo image`}
                                    />
                                </a>
                            </div>
                        )
                    })}
            </div>
        </>
    )
}

export default SponsorList
