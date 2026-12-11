import type { SvgComponent } from 'astro/types'
import programs_overview_img from '../../../assets/programs/02_programs - launchpad - program overview.svg'
import key_outcomes_img from '../../../assets/programs/03_programs - launchpad - key outcomes.svg'
import who_its_for_img from '../../../assets/programs/04_programs - launchpad - who its for.svg'
import roadmap_img from '../../../assets/programs/05_programs - launchpad - the roadmap.svg'
import program_focus_img from '../../../assets/programs/07_programs - careers - program focus.svg'
import career_who_its_for_img from '../../../assets/programs/08_programs - careers - who its for.svg'
import topics_covered_img from '../../../assets/programs/09_programs - careers - topics covered.svg'

interface TabContent {
    id: string
    label: string
    image?: ImageMetadata //Where is SvgComponent
    imageAlt?: string
    title: string
    description: string
    bullets: { label: string; text: string }[]
}

interface CohortStatus {
    statusSubtitle: string
    description: string
    bullets: { label: string; text: string }[]
    buttonText: string
    buttonHref: string
}

export interface ProgramTabSectionProps {
    sectionId: string
    programTitle: string
    cohortStatus: CohortStatus
    tabs: TabContent[]
}

type CopyBlock =
    | {
          type: 'paragraph'
          text: string
      }
    | {
          type: 'list'
          items: { [opening: string]: string }[]
      }

type SquadContent = {
    subheading: string
    image?: SvgComponent & ImageMetadata
    imageAlt?: string
    detailed_copy: CopyBlock[]
}

export const cherrySquadContent: SquadContent[] = [
    {
        subheading: 'Program Purpose',
        detailed_copy: [
            {
                type: 'paragraph',
                text: 'A community-driven space built to provide continuous, flexible project experience. Cherry Squads exists to give emerging tech talent a collaborative sandbox to maintain momentum, refine cross-functional skills, and build live software at their own pace.',
            },
        ],
    },
    {
        subheading: 'Reasons to Join',
        detailed_copy: [
            {
                type: 'list',
                items: [
                    {
                        opening: 'Stay Connected & Keep Building: ',
                        details:
                            'Remain active in an encouraging, peer-led tech network where you can keep your skills sharp and stay accountable between roles.',
                    },
                    {
                        opening: 'Flexible Career Momentum: ',
                        details:
                            'Gain practical skills and project leadership on a schedule that fits your bandwidth between roles or alongside other work/study commitments.',
                    },
                    {
                        opening: 'Cross-Functional Teamwork: ',
                        details:
                            'Collaborate directly with developers, product managers, and UX designers/writers in a real agile environment—turning networking into active co-creation.',
                    },
                    {
                        opening: 'Expand Your Portfolio: ',
                        details:
                            'Pitch your own project idea to find collaborators within the community. Turn community collaboration into tangible proof of your skills by shipping production-ready applications that strengthen your portfolio and resume.',
                    },
                ],
            },
        ],
    },
    {
        subheading: 'Who It’s For',
        detailed_copy: [
            {
                type: 'paragraph',
                text: 'Designed for developers, product managers, and UX designers/writers looking for an active, collaborative network to build with. While Cherry Launchpad graduates receive priority placement because of their shared baseline, Squads is open to anyone looking for a supportive tech community. Applications outside of Launchpad are warmly welcomed onto our waitlist, with new members placed as spots open throughout the year.',
            },
        ],
    },
    {
        subheading: 'How It Works',
        detailed_copy: [
            {
                type: 'list',
                items: [
                    {
                        opening: 'Step 1 – Match: ',
                        details:
                            'Step into our community space, browse open projects, and find a squad that aligns with your product goals.',
                    },
                    {
                        opening: 'Step 2 – Build: ',
                        details:
                            'Sync with your cross-functional team to collaborate, manage a backlog, and solve real-world problems.',
                    },
                    {
                        opening: 'Step 3 – Ship: ',
                        details:
                            'Deploy live projects to production, adding verifiable, collaborative team experience to your resume.',
                    },
                ],
            },
        ],
    },
]

export const launchpadTabs: SquadContent[] = [
    {
        subheading: 'Program Overview',
        image: programs_overview_img,
        imageAlt: 'Programs Overview image',
        detailed_copy: [
            {
                type: 'paragraph',
                text: 'A foundational 15-week project sprint designed to translate your learned skills into valuable, cross-functional team experience.',
            },
            {
                type: 'list',
                items: [
                    {
                        opening: 'Format: ',
                        details:
                            'A guided team sprint mimicking a true production environment.',
                    },
                    {
                        opening: 'Commitment: ',
                        details:
                            '7–10 hours weekly, designed to fit alongside work/studies.',
                    },
                    {
                        opening: 'Milestones: ',
                        details:
                            'Structured tasks and mentorship to build/deploy a live project.',
                    },
                    {
                        opening: 'Cost: ',
                        details:
                            '100% free, with ways to give back through community support later.',
                    },
                ],
            },
        ],
    },
    {
        subheading: 'Key Outcomes',
        image: key_outcomes_img,
        imageAlt: 'Key Outcomes Image',
        detailed_copy: [
            {
                type: 'paragraph',
                text: 'Move the needle on your professional career goals.',
            },
            {
                type: 'list',
                items: [
                    {
                        opening: 'Team Experience: ',
                        details:
                            'Collaborate with developers, product managers, and UX designers/writers.',
                    },
                    {
                        opening: 'MVP Launch: ',
                        details:
                            'Build a high-quality project from concept to deployment.',
                    },
                    {
                        opening: 'Accessibility: ',
                        details:
                            'Practice inclusive design/coding to meet industry standards.',
                    },
                    {
                        opening: 'Tool Stack: ',
                        details:
                            'Gain hands-on experience with React, Tailwind, Figma, and Jira.',
                    },
                    {
                        opening: 'Mentorship: ',
                        details:
                            'Receive direct feedback/guidance from industry professionals.',
                    },
                ],
            },
        ],
    },
    {
        subheading: "Who It's For",
        image: who_its_for_img,
        imageAlt: 'Key Outcomes Image',
        detailed_copy: [
            {
                type: 'paragraph',
                text: 'Check your alignment with our mission.',
            },
            {
                type: 'list',
                items: [
                    {
                        opening: 'Community: ',
                        details:
                            'You identify as an underrepresented and marginalized gender (i.e., Women, Non-binary, Trans).',
                    },
                    {
                        opening: 'Career Path: ',
                        details:
                            'You aspire to be a developer, product manager, or UX designer/writer.',
                    },
                    {
                        opening: 'Readiness: ',
                        details:
                            'You already have foundational skills and plan to job hunt within the next 1-3 months.',
                    },
                    {
                        opening: 'Portfolio: ',
                        details:
                            'You want to add a collaborative, live project to your resume.',
                    },
                    {
                        opening: 'Values: ',
                        details:
                            'You are committed to accessibility and empowering your peers.',
                    },
                ],
            },
        ],
    },
    {
        subheading: 'The Roadmap',
        image: roadmap_img,
        imageAlt: 'Roadmap Image',
        detailed_copy: [
            {
                type: 'paragraph',
                text: 'A structured 15-week journey from onboarding to deployment.',
            },
            {
                type: 'list',
                items: [
                    {
                        opening: 'Weeks 1–2: ',
                        details:
                            'Team formation, project scoping, and onboarding.',
                    },
                    {
                        opening: 'Weeks 3–10: ',
                        details:
                            'Sprint cycles with weekly milestones and check-ins.',
                    },
                    {
                        opening: 'Weeks 11–13: ',
                        details:
                            'Build and integration sprints toward a working product.',
                    },
                    {
                        opening: 'Weeks 14–15: ',
                        details:
                            'Final deployment, demo day, and community celebration.',
                    },
                    {
                        opening: 'Launch (Week 15): ',
                        details:
                            'Present to the community and join our alumni network.',
                    },
                ],
            },
        ],
    },
]

export const careersTabs: SquadContent[] = [
    {
        subheading: 'Program Focus',
        image: program_focus_img,
        imageAlt: 'Program Focus image',
        detailed_copy: [
            {
                type: 'paragraph',
                text: 'This 6-week intensive is designed to refine your professional edge and prepare you for the tech hiring landscape. Through peer accountability and targeted mentor feedback, we focus on translating your existing foundational skills and project experience into application readiness. Our goal is to help you find your story, polish your job assets, and bridge the gap to your next role in tech.',
            },
        ],
    },
    {
        subheading: "Who It's For",
        image: career_who_its_for_img,
        imageAlt: 'Career Who It`s For Image',
        detailed_copy: [
            {
                type: 'paragraph',
                text: 'Tailor-made for Cherry Launchpad graduates and active members of Cherry Squads preparing to take the final leap in their tech journey. If you have built your project foundation and you are ready to refine your portfolio, practice interviews, and land a role, we encourage you to apply during our next open application window!',
            },
        ],
    },
    {
        subheading: 'Topics Covered',
        image: topics_covered_img,
        imageAlt: 'Topics Covered Image',
        detailed_copy: [
            {
                type: 'paragraph',
                text: 'As we continue to refine our upcoming curriculum, our core focus areas centre on 3 essential pillars of the job search.',
            },
            {
                type: 'list',
                items: [
                    {
                        opening: 'Foundations & Storytelling: ',
                        details:
                            'Map out your career targets, build workplace confidence, and learn how to articulate your personal narrative and transferable skills.',
                    },
                    {
                        opening: 'Asset Optimization: ',
                        details:
                            'Tailor your resume, LinkedIn profile, and GitHub/ portfolio to showcase your highest-impact project work and attract tech recruiters. Learn effective strategies for focused industry networking.',
                    },
                    {
                        opening: 'Interview Readiness: ',
                        details:
                            'Prepare for the real hiring environment with discipline-specific mock interviews, behavioural prep, and direct, actionable feedback from industry mentors.',
                    },
                ],
            },
        ],
    },
]

export const launchpadCohort: CohortStatus = {
    statusSubtitle: 'Applications Currently Closed',
    description:
        'Our cohorts typically run once a year in the Fall. Sign up for the Cherry On Tech newsletter to get notified as soon as new cohort dates and application windows are announced!',
    bullets: [
        { label: 'Typical Schedule', text: 'August – December' },
        { label: 'Next Window', text: 'Announced via our newsletter' },
    ],
    buttonText: 'Subscribe for Updates',
    buttonHref: '#',
}

export const careersCohort: CohortStatus = {
    statusSubtitle: 'Open Year-Round',
    description:
        'Cherry Careers resources and coaching are available on an ongoing basis. Join the community to get started any time.',
    bullets: [
        {
            label: 'Access',
            text: 'Open to all Cherry On Tech community members',
        },
        {
            label: 'Coaching Sessions',
            text: 'Scheduled monthly — check the community calendar',
        },
    ],
    buttonText: 'Join the Community',
    buttonHref: '#',
}
