import '../../styles/tab_section.css'
import type { SvgComponent } from 'astro/types'
import { Fragment, useState, useEffect, type ReactNode } from 'react'
import Icon from '../Icon'
import { assetSrc } from '../../util/assetSrc'

type DropdownListProps<T> = {
    items: T[]
    getHeading: (item: T) => ReactNode
    renderContent: (item: T) => ReactNode
    getKey?: (item: T, index: number) => string | number
    tabImage?: (item: T) => (SvgComponent & ImageMetadata) | undefined
    sectionType: string
}

const systemMessages = {
    loading_msg_branded: 'Cherry-picking the goods...🍒',
    global_err_fetch_failed: {
        headline: 'Temporarily unavailable.',
        uiCopy: 'Unable to fetch {content_type} right now.',
    },
}

interface ProgramStatusResponse {
    programName: string
    cohortName: string
    status: string
    appStartDate: Date
    appEndDate: Date
    cohortStartDate: Date
    cohortEndDate: Date
    formattedCohortDates: string
    formattedAppWindow: string
}

function TabSection<T>({
    sectionType,
    items,
    getHeading,
    renderContent,
    getKey,
    tabImage,
}: DropdownListProps<T>) {
    const [activeTab, setActiveTab] = useState(items[0].subheading) //items[0].subheading
    const activeContent =
        items.find((t) => t.subheading === activeTab) ?? items[0]

    const [records, setRecords] = useState<ProgramStatusResponse[] | null>(null)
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
                    'program status records'
                )
            )
            return
        }

        const controller = new AbortController()

        fetch(`${apiUrl}/api/v1/program-status`, {
            signal: controller.signal,
        })
            .then((response) => {
                if (!response.ok) throw new Error('Request failed')
                console.log('response.json()')
                console.log(response.json())
                return response.json() as Promise<ProgramStatusResponse[]>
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
                        'program status records'
                    )
                )
            })

        return () => controller.abort()
    }, [])

    return (
        <>
            {items && (
                <Fragment>
                    <div className="program-layout">
                        <div className="program-left">
                            <div className="cohort-status">
                                <h2>Next Cohort Status</h2>
                                <p className="cohort-status-subtitle font-bold">
                                    Status Subtitle
                                </p>
                                <p>
                                    Our cohorts typically run once a year in the
                                    Fall. Sign up for the Cherry On Tech
                                    newsletter to get notified as soon as new
                                    cohort dates and application windows are
                                    announced!
                                </p>
                            </div>
                            <a
                                href="https://www.linkedin.com/newsletters/cherryontech-newsletter-7164685602104225792/"
                                className="btn btn-stroke"
                                target="_blank"
                            >
                                Subscribe for Updates
                                <Icon name="arrow-right" />
                            </a>

                            <nav
                                className="program-tabs-nav"
                                aria-label={`program title sections`}
                            >
                                {items.map((tab, index) => (
                                    <div
                                        key={tab.subheading}
                                        className="program-tab-container"
                                    >
                                        <button
                                            className={`program-tab-btn ${activeTab === tab.subheading ? `active` : ''}`}
                                            onClick={() =>
                                                setActiveTab(tab.subheading)
                                            }
                                        >
                                            {getHeading(tab)}
                                        </button>
                                        {activeTab === tab.subheading && (
                                            <div
                                                className="tab-indicator"
                                                aria-hidden="true"
                                            >
                                                <span className="tab-dot" />
                                                <span className="tab-line" />
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </nav>
                        </div>

                        <div className="program-right">
                            {activeContent.image && (
                                <div className="program-tab-image">
                                    <img
                                        src={assetSrc(activeContent.image)}
                                        alt={activeContent.imageAlt ?? ''}
                                    />
                                </div>
                            )}
                            <div className="program-tab-content">
                                <h2>{activeContent.subheading}</h2>
                                {activeContent?.detailed_copy.map(
                                    (block, index) => {
                                        if (block.type === 'paragraph') {
                                            return (
                                                <p key={index}>{block.text}</p>
                                            )
                                        }

                                        return (
                                            <ul key={index}>
                                                {block.items.map(
                                                    (item, itemIndex) => (
                                                        <li key={itemIndex}>
                                                            <span className="font-bold">
                                                                {item.opening}
                                                            </span>{' '}
                                                            {item.details}
                                                        </li>
                                                    )
                                                )}
                                            </ul>
                                        )
                                    }
                                )}
                            </div>
                        </div>
                    </div>
                </Fragment>
            )}
        </>
    )
}

export default TabSection
