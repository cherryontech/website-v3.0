import '../../styles/programs.css'
import '../../styles/tab_section.css'
import { useState, useEffect } from 'react'

import bluePathHero from '../../assets/programs/01_programs_hero.svg'
import squadChat from '../../assets/programs/06_programs_squads.svg'
import Icon from '../Icon'
import DropdownList from './DropdownList'
import TabSection from './TabSection'
import { systemMessages } from '../../util/systemMessages'

import {
    launchpadTabs,
    careersTabs,
    cherrySquadContent,
} from './data/program_tab_data.ts'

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

const Programs_Page = () => {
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
                return response.json() as Promise<ProgramStatusResponse[]>
            })
            .then((data) => {
                setRecords(data)
            })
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

    const missingRecordError =
        systemMessages.global_err_fetch_failed.uiCopy.replace(
            '{content_type}',
            'program status records'
        )

    const programStatus = (programName: string) => {
        if (error) {
            return { programStatusData: null, error }
        }
        if (!records) {
            return { programStatusData: null, error: null }
        }
        const programStatusData =
            records.find((record) => record.programName === programName) ?? null
        return {
            programStatusData,
            error: programStatusData ? null : missingRecordError,
        }
    }

    const launchpadStatus = programStatus('Cherry Launchpad')
    const careersStatus = programStatus('Cherry Careers')

    return (
        <>
            <section className="hero section-pink" aria-labelledby="hero-title">
                <div className="hero_container hero_grid">
                    <div className="hero_copy">
                        <h1 id="hero-title">
                            Choose <span>Your Path</span> To Growth
                        </h1>
                        <p>
                            From design and development foundations to
                            field-ready experience, find your best fit.
                        </p>
                        <div className="button-container">
                            <a
                                href="#cherry-launchpad"
                                className="btn btn-stroke"
                            >
                                Cherry Launchpad
                            </a>
                            <a
                                href="#cherry-squads"
                                className="btn btn-primary"
                            >
                                Cherry Squads
                            </a>
                            <a
                                href="#cherry-careers"
                                className="btn btn-primary"
                            >
                                Cherry Careers
                            </a>
                        </div>
                    </div>
                    <div className="hero__image">
                        <img
                            src={bluePathHero.src}
                            alt="3 people walking on a path going up"
                        />
                    </div>
                </div>
            </section>

            <section
                className="section-white program-section"
                aria-labelledby="launchpad-header-id"
                id="cherry-launchpad"
            >
                {/* Mobile version must use the DropdownList component*/}
                <h2
                    id="launchpad-header-id"
                    className="cherry-launchpad__title display-2"
                >
                    Cherry Launchpad
                </h2>
                <TabSection
                    programStatusData={launchpadStatus.programStatusData}
                    error={launchpadStatus.error}
                    items={launchpadTabs}
                    getHeading={(element) => element.subheading}
                />
                <div className="cherry-squad__body">
                    <div className="cherry-squad__content mobile-dropdown-container">
                        <DropdownList
                            sectionName="launchpad"
                            items={launchpadTabs}

                            classNames={{
                                block: 'cs-content-block',
                                heading: 'cs-heading',
                                copy: 'cs-copy',
                            }}

                            getHeading={(element) => element.subheading}
                            tabImage={(element) => element.image}
                            renderContent={(element) => (
                                <>
                                    {element.detailed_copy.map(
                                        (block, index) => (
                                            <div key={index}>
                                                {block.type === 'paragraph' ? (
                                                    <p>{block.text}</p>
                                                ) : (
                                                    <ul>
                                                        {block.items.map(
                                                            (
                                                                bulletpoint,
                                                                i
                                                            ) => (
                                                                <li key={i}>
                                                                    <b>
                                                                        {
                                                                            bulletpoint.opening
                                                                        }
                                                                    </b>
                                                                    {
                                                                        bulletpoint.details
                                                                    }
                                                                </li>
                                                            )
                                                        )}
                                                    </ul>
                                                )}
                                            </div>
                                        )
                                    )}
                                </>
                            )}
                        />
                    </div>
                </div>
            </section>

            <section
                id="cherry-squads"
                aria-labelledby="squads-header-id"
                className="cherry-squads section-pink"
            >
                <h2
                    id="squads-header-id"
                    className="cherry-squads__title display-2"
                >
                    Cherry Squads
                </h2>
                <div className="cherry-squad__body">
                    <img
                        className="cherry-squad__image"
                        src={squadChat.src}
                        alt=""
                    />
                    <div className="cherry-squad__content">
                        <DropdownList
                            items={cherrySquadContent}
                            sectionName="squads"
                            classNames={{
                                block: 'cs-content-block',
                                heading: 'cs-heading',
                                copy: 'cs-copy',
                            }}

                            getHeading={(element) => element.subheading}

                            renderContent={(element) => (
                                <>
                                    {element.detailed_copy.map(
                                        (block, index) => (
                                            <div key={index}>
                                                {block.type === 'paragraph' ? (
                                                    <p>{block.text}</p>
                                                ) : (
                                                    <ul>
                                                        {block.items.map(
                                                            (
                                                                bulletpoint,
                                                                i
                                                            ) => (
                                                                <li key={i}>
                                                                    <b>
                                                                        {
                                                                            bulletpoint.opening
                                                                        }
                                                                    </b>
                                                                    {
                                                                        bulletpoint.details
                                                                    }
                                                                </li>
                                                            )
                                                        )}
                                                    </ul>
                                                )}

                                                {index !==
                                                    element.detailed_copy
                                                        .length -
                                                        1 && <hr />}
                                            </div>
                                        )
                                    )}
                                </>
                            )}
                        />

                        <a
                            href="https://docs.google.com/forms/d/e/1FAIpQLSecu_QLirIwBQQT1abV-dBkTXYMXeBTCqtfujrujDVKM5WAXw/viewform"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-stroke btn"
                        >
                            <span>Join Our Waitlist</span>
                            <Icon name="arrow-right" className="btn__icon" />
                            <span className="sr-only">
                                (form opens in a new tab)
                            </span>
                        </a>
                    </div>
                </div>
            </section>

            <section
                className="section-white program-section"
                aria-labelledby="careers-header-id"
                id="cherry-careers"
            >
                {/* Desktop and mobile */}
                <h2
                    id="careers-header-id"
                    className="cherry-careers__title display-2"
                >
                    Cherry Careers
                </h2>

                <TabSection
                    programStatusData={careersStatus.programStatusData}
                    error={careersStatus.error}
                    items={careersTabs}
                    getHeading={(element) => element.subheading}
                />

                <div className="cherry-squad__body">
                    <div className="cherry-squad__content mobile-dropdown-container">
                        <DropdownList
                            items={careersTabs}
                            sectionName="careers"
                            classNames={{
                                block: 'cs-content-block',
                                heading: 'cs-heading',
                                copy: 'cs-copy',
                            }}

                            getHeading={(element) => element.subheading}
                            tabImage={(element) => element.image}
                            renderContent={(element) => (
                                <>
                                    {element.detailed_copy.map(
                                        (block, index) => (
                                            <div key={index}>
                                                {block.type === 'paragraph' ? (
                                                    <p>{block.text}</p>
                                                ) : (
                                                    <ul>
                                                        {block.items.map(
                                                            (
                                                                bulletpoint,
                                                                i
                                                            ) => (
                                                                <li key={i}>
                                                                    <b>
                                                                        {
                                                                            bulletpoint.opening
                                                                        }
                                                                    </b>
                                                                    {
                                                                        bulletpoint.details
                                                                    }
                                                                </li>
                                                            )
                                                        )}
                                                    </ul>
                                                )}
                                            </div>
                                        )
                                    )}
                                </>
                            )}
                        />
                    </div>
                </div>
            </section>

            <section
                className="section-still-have-qs section-pink"
                aria-labelledby="questions-header-id"
            >
                <div className="shq-content-block">
                    <h1 id="questions-header-id">Still Have Questions?</h1>
                    <p>
                        Reach out to us at{' '}
                        <a
                            className="email"
                            href="mailto:programs@cherryontech.org"
                        >
                            programs@cherryontech.org
                        </a>{' '}
                        for any program questions.
                        <br></br>
                        <br></br>
                        Get to know us and find your path in tech. Join our
                        upcoming events to hear directly from alumni and mentors
                        about the cherry experience.
                    </p>
                    <a
                        href="https://www.linkedin.com/newsletters/cherryontech-newsletter-7164685602104225792"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-stroke btn"
                    >
                        <span>Follow the Bunch</span>
                        <Icon name="arrow-right" className="btn__icon" />
                        <span className="sr-only">(opens in a new tab)</span>
                    </a>
                </div>
            </section>
        </>
    )
}

export default Programs_Page
