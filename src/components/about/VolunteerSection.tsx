import { useState, useEffect } from 'react'
import { systemMessages } from '../../util/systemMessages'

interface VolunteerTableProps {
    url: string
    title: string
}

interface VolunteerListProps {
    records: VolunteerResponse[] | null
    error: string | null
    title: string
    url: string
}

interface VolunteerResponse {
    volunteerType: string
    focus: string
}

const VolunteerSection = () => {
    const [records, setRecords] = useState<VolunteerResponse[] | null>(null)
    const [error, setError] = useState<string | null>(null)

    //Placeholder for fetching volunteer records

    useEffect(() => {
        const apiUrl = import.meta.env.PUBLIC_CONTENT_API_URL?.replace(
            /\/$/,
            ''
        )
        if (!apiUrl) {
            setError(
                systemMessages.global_err_fetch_failed.uiCopy.replace(
                    '{content_type}',
                    'volunteer records'
                )
            )
            return
        }

        const controller = new AbortController()

        fetch(`${apiUrl}/api/v1/volunteers`, {
            signal: controller.signal,
        })
            .then((response) => {
                if (!response.ok) throw new Error('Request failed')
                return response.json() as Promise<VolunteerResponse[]>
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
                        'volunteer records'
                    )
                )
            })

        return () => controller.abort()
    }, [])

    useEffect(() => {
        console.log('records in useEffect')
        console.log(records)
    }, [records])

    const volunteerStatus = (volunteerType: string) => {
        if (error) {
            return { volunteerStatusData: null, error }
        }
        if (!records) {
            return { volunteerStatusData: null, error: null }
        }

        console.log('records in volunteerStatus')
        console.log(records)

        const volunteerStatusData = records.filter(
            (record) =>
                record.volunteerType === volunteerType &&
                record.focus !== 'Inactive'
        )

        return {
            volunteerStatusData,
            error: null,
        }
    }

    const communitySquadStatus = volunteerStatus('Internal Ops Team')
    const guestCherriesStatus = volunteerStatus('External Guests')

    return (
        <>
            <section
                className="section-volunteers"
                aria-labelledby="volunteers-title"
            >
                <div className="volunteer-container">
                    <div className="text-container header-content-container">
                        <h1 id="volunteers-title">Our Helping Cherries</h1>
                        <p>
                            Cherry On Tech is powered by an incredible, rotating
                            squad of mentors and community members who dedicate
                            their time to building together. Whether sharing
                            industry expertise or helping behind the scenes,
                            every contributor keeps our ecosystem growing.
                        </p>
                    </div>
                    <div className="volunteer-tables">
                        <h2 className="volunteer-title">The Community Squad</h2>
                        <VolunteerList
                            records={communitySquadStatus.volunteerStatusData}
                            error={communitySquadStatus.error}
                            title="Community Squad members"
                            url="https://airtable.com/embed/appQGB7QVsOOx0rX1/shrtN10W9uJvICrBp"
                        />
                    </div>
                    <div>
                        <h2 className="volunteer-title">Guest Cherries</h2>
                        <VolunteerList
                            records={guestCherriesStatus.volunteerStatusData}
                            error={guestCherriesStatus.error}
                            title="Guest cherries"
                            url="https://airtable.com/embed/appQGB7QVsOOx0rX1/shrHSd5CTlUEzeYuj"
                        />
                    </div>
                </div>
            </section>
        </>
    )
}

const VolunteerList = ({ records, error, title, url }: VolunteerListProps) => {
    console.log('records in VolunteerList')
    console.log(records)

    if (error) {
        return (
            <div role="alert">
                <h3>{systemMessages.global_err_fetch_failed.headline}</h3>
                <p>{error}</p>
            </div>
        )
    }

    if (!records) {
        return <p>{systemMessages.loading_msg_branded}</p>
    }

    if (records.length === 0) {
        return <EmptyStateCard />
    }

    return <VolunteerTable title={title} url={url} />
}

const VolunteerTable = ({ url, title }: VolunteerTableProps) => {
    return (
        <div>
            <div className="">
                <iframe
                    className="airtable-embed volunteer-list"
                    src={`${url}`}
                    title={title}
                ></iframe>
            </div>
        </div>
    )
}

const EmptyStateCard = () => {
    return (
        <div className="empty-state-card">
            <div className="text-container">
                <h3 className="font-bold">
                    {systemMessages.failed_empty_state}
                </h3>
                <p>
                    We’re currently between cohort cycles and updating our
                    community roster. Check back soon to meet our latest team,
                    or reach out if you'd like to get involved with Cherry On
                    Tech!
                </p>
            </div>
            <a href="/get-involved" className="btn btn-stroke">
                Find Your Role
            </a>
        </div>
    )
}

export default VolunteerSection
