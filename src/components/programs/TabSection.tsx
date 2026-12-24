import '../../styles/tab_section.css'
import { systemMessages } from '../../util/systemMessages'
import type { SvgComponent } from 'astro/types'
import { Fragment, useState, useEffect, type ReactNode } from 'react'
import Icon from '../Icon'
import { assetSrc } from '../../util/assetSrc'

interface ProgramStatusData {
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

type TabCopyBlock =
    | {
          type: 'paragraph'
          text: string
      }
    | {
          type: 'list'
          items: { [key: string]: string }[]
      }

type TabItem = {
    subheading: string
    image?: SvgComponent & ImageMetadata
    imageAlt?: string
    detailed_copy: TabCopyBlock[]
}

type TabSectionProps<T extends TabItem> = {
    programStatusData?: ProgramStatusData | null
    getHeading: (item: T) => ReactNode
    items: T[]
    error?: string | null
}

const newsletterHref =
    'https://www.linkedin.com/newsletters/cherryontech-newsletter-7164685602104225792/'

const googleFormHref =
    'https://docs.google.com/forms/d/e/1FAIpQLSecu_QLirIwBQQT1abV-dBkTXYMXeBTCqtfujrujDVKM5WAXw/viewform'

function applicationYear(value?: Date | string) {
    if (!value) return ''
    if (typeof value === 'string') {
        return value.match(/^(\d{4})/)?.[1] ?? ''
    }
    return Number.isNaN(value.getTime()) ? '' : String(value.getUTCFullYear())
}

const tabSectionMessages = {
    launchpad: {
        closed: {
            body: 'Our cohorts typically run once a year in the Fall. Sign up for the Cherry On Tech newsletter to get notified as soon as new cohort dates and application windows are announced!',
            schedule: 'August - December',
            window: 'Announced via our newsletter',
            buttonLabel: 'Subscribe for Updates',
            buttonHref: newsletterHref,
        },
        open: {
            subtitleDate: 'Fall',
            body: 'Take the first step towards an exciting career in tech. Applications are live for a limited time!',
            buttonLabel: 'Join Cherry Launchpad',
            buttonHref: googleFormHref,
        },
    },
    careers: {
        closed: {
            body: 'Our cohorts typically run once a year in the Spring. Sign up for the Cherry On Tech newsletter to get notified as soon as new cohort dates and application windows are announced!',
            schedule: 'January - February',
            window: 'Announced via our newsletter',
            buttonLabel: 'Subscribe for Updates',
            buttonHref: newsletterHref,
        },
        open: {
            subtitleDate: 'Spring',
            body: 'Take the first step towards an exciting career in tech. Applications are live for a limited time!',
            buttonLabel: 'Join Cherry Careers',
            buttonHref: googleFormHref,
        },
    },
}

function TabSection<T extends TabItem>({
    programStatusData,
    items,
    getHeading,
    error,
}: TabSectionProps<T>) {
    const [activeTab, setActiveTab] = useState(items[0].subheading)
    const activeContent =
        items.find((t) => t.subheading === activeTab) ?? items[0]
    const programMessages =
        programStatusData?.programName === 'Cherry Launchpad'
            ? tabSectionMessages.launchpad
            : tabSectionMessages.careers
    const applicationsOpen = programStatusData?.status === 'Open'
    const statusMessages = applicationsOpen
        ? programMessages.open
        : programMessages.closed
    const cohortButton = programStatusData
        ? {
              label: statusMessages.buttonLabel,
              href: statusMessages.buttonHref,
          }
        : error
          ? {
                label: tabSectionMessages.launchpad.closed.buttonLabel,
                href: newsletterHref,
            }
          : null
    const buttonOpensNewTab = cohortButton?.href.startsWith('http') ?? false
    const openCohortLabel = [
        programMessages.open.subtitleDate,
        applicationYear(
            programStatusData?.appStartDate || programStatusData?.appEndDate
        ),
    ]
        .filter(Boolean)
        .join(' ')

    console.log('programStatusData')
    console.log(programStatusData)

    return (
        <>
            {items && (
                <Fragment>
                    <div className="program-layout">
                        <div className="program-left">
                            <div className="cohort-status">
                                {!programStatusData && !error ? (
                                    <p>{systemMessages.loading_msg_branded}</p>
                                ) : (
                                    <>
                                        <h2>Next Cohort Status</h2>
                                        {error ? (
                                            <div role="alert">
                                                <p className="cohort-status-subtitle font-bold">
                                                    {
                                                        systemMessages
                                                            .global_err_fetch_failed
                                                            .headline
                                                    }
                                                </p>
                                                <p>{error}</p>
                                            </div>
                                        ) : applicationsOpen ? (
                                            <>
                                                <p className="cohort-status-subtitle font-bold">
                                                    {openCohortLabel} Cohort
                                                    Applications Open
                                                </p>
                                                <p>
                                                    {programMessages.open.body}
                                                </p>
                                                <ul>
                                                    {' '}
                                                    <li>
                                                        <div className="list-item-container">
                                                            <div className="font-bold">
                                                                Application:{' '}
                                                            </div>{' '}
                                                            {
                                                                programStatusData?.formattedAppWindow
                                                            }
                                                        </div>
                                                    </li>
                                                    <li>
                                                        <div className="list-item-container">
                                                            <div className="font-bold">
                                                                Cohort
                                                                Dates:{' '}
                                                            </div>{' '}
                                                            {
                                                                programStatusData?.formattedCohortDates
                                                            }
                                                        </div>
                                                    </li>
                                                </ul>
                                            </>
                                        ) : (
                                            <>
                                                <p className="cohort-status-subtitle font-bold">
                                                    Applications Currently
                                                    Closed
                                                </p>
                                                <p>
                                                    {
                                                        programMessages.closed
                                                            .body
                                                    }
                                                </p>
                                                <ul>
                                                    {' '}
                                                    {/* Change this */}
                                                    <li>
                                                        <div className="list-item-container">
                                                            <div className="font-bold">
                                                                Typical
                                                                Schedule:
                                                            </div>{' '}
                                                            {
                                                                programMessages
                                                                    .closed
                                                                    .schedule
                                                            }
                                                        </div>
                                                    </li>
                                                    <li>
                                                        <div className="list-item-container">
                                                            <div className="font-bold">
                                                                Next
                                                                Window:{' '}
                                                            </div>{' '}
                                                            {
                                                                programMessages
                                                                    .closed
                                                                    .window
                                                            }
                                                        </div>
                                                    </li>
                                                </ul>
                                            </>
                                        )}
                                    </>
                                )}
                            </div>
                            {cohortButton && (
                                <a
                                    href={cohortButton.href}
                                    className="btn btn-stroke"
                                    target={
                                        buttonOpensNewTab ? '_blank' : undefined
                                    }
                                    rel={
                                        buttonOpensNewTab
                                            ? 'noopener noreferrer'
                                            : undefined
                                    }
                                >
                                    {cohortButton.label}
                                    {buttonOpensNewTab && (
                                        <span className="sr-only">
                                            (opens in a new tab)
                                        </span>
                                    )}
                                    <Icon name="arrow-right" />
                                </a>
                            )}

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
