import profile from '@/data/profile.json'
import projects from '@/data/projects.json'
import services from '@/data/services.json'

export const siteUrl = 'https://mutaqorrobin.online'
export const siteTitle =
    'Ain Mutaqorrobin | Software Engineer for web and mobile apps'
export const siteDescription =
    'Software engineer in Kuala Lumpur. I build web and mobile apps for businesses and take them all the way: the screens, the system behind them, and the launch.'

export type ProjectStatus = 'development' | 'deprecated' | 'live'

/** A box in the architecture diagram, placed on a `cols` × `rows` grid. */
export type DiagramNode = {
    id: string
    name: string
    detail: string
    /** Grid column; halves centre a box between two columns. */
    col: number
    row: number
    kind?: 'external' | 'store'
    highlight?: boolean
}

export type DiagramEdge = {
    from: string
    to: string
    label?: string
    /** Queues and events: drawn dashed and animated. */
    async?: boolean
    /** Arrowheads at both ends, e.g. publish and subscribe. */
    both?: boolean
    /** For boxes in the same row that sit too close for a straight arrow. */
    route?: 'over' | 'under'
}

/** A labelled boundary drawn behind a group of boxes (a host, a subnet). */
export type DiagramZone = {
    label: string
    col: number
    row: number
    colSpan: number
    rowSpan: number
    /** Pulls a nested zone in from its parent's edges. */
    inset?: number
}

/**
 * The order things happen in, played as a dot moving along the arrows. Each
 * path lists node ids, and every neighbouring pair needs an arrow between
 * them. Going against an arrow is a reply. Several paths in one step move at
 * the same time.
 */
export type DiagramTraceData = {
    title: string
    steps: { note: string; paths: string[][] }[]
}

export type Diagram = {
    title: string
    cols: number
    rows: number
    zones?: DiagramZone[]
    nodes: DiagramNode[]
    edges: DiagramEdge[]
    trace: DiagramTraceData
}

export type CaseStudy = {
    headline: string
    problem: string[]
    stackGroups: { label: string; items: string }[]
    diagram: Diagram
    flow: {
        title: string
        /** Happy-path states, left to right; the last one renders as done. */
        states: string[]
        failState?: string
        steps: string[]
    }
    decisions: { tag: string; title: string; body: string }[]
    /** Leave empty when visitors cannot run it, e.g. a private repository. */
    deploy: { comment: string; command: string }[]
    /** Hidden until written, so a draft never ships as a visible TODO. */
    lessons: string[]
}

/**
 * The plain-language side of a project, written for a client who is not an
 * engineer. A project that has one is client-facing: it is shown first, with
 * a "Try it" button, and its engineering detail moves lower on its page.
 */
export type PlainProject = {
    /** One line for cards. */
    summary: string
    what: string
    who: string
    did: string
    /** Anything a visitor should know before clicking "Try it". */
    tryNote?: string
}

export type Project = {
    slug: string
    name: string
    date: string
    stack: string[]
    status: ProjectStatus
    /** Empty when the repository is private, which hides the source link. */
    githubRepo: string
    hostedLink: string
    tagline: string
    summary: string[]
    /** Real screenshot in public/. Projects without a UI use `command`. */
    image?: string
    /** The one-liner that runs the project, shown for CLIs and infra. */
    command?: string
    /** One checkable fact for technical readers, e.g. a download count. */
    note?: string
    plain?: PlainProject
    caseStudy?: CaseStudy
}

/** A client-facing project: it has a plain block, a screenshot and a live site. */
export type ClientProject = Project & { plain: PlainProject; image: string }

export type WorkExperience = {
    company: string
    role: string
    period: string
    summary: string
    tags: string[]
    highlights: string[]
}

/** One layer of an app, as drawn in the home page hero. */
export type AppLayer = {
    name: string
    /** What the layer is, for someone who is not an engineer. */
    line: string
    /** What it is built with, for someone who is. */
    tag: string
}

export type Profile = {
    name: string
    role: string
    /** Short form of `location` for the hero label. */
    city: string
    location: string
    timezone: string
    /** The offer, in the biggest type on the home page. */
    headline: string
    /** The sentence under the headline. */
    tagline: string
    /** The availability badge, e.g. "Available for projects". */
    status: string
    availability: string
    contact: {
        email: string
        github: string
        linkedin: string
        phone: string
        whatsapp: string
    }
    /** The downloadable résumé, served from public/. */
    resume: { pdf: string; pages: number }
    about: string[]
    principles: { title: string; body: string }[]
    learning: string[]
    /** The four layers of an app in the hero drawing, top first. */
    layers: AppLayer[]
    /**
     * The current job in plain words for the home page. The technical wording
     * of the same work lives in `workExperience[0].highlights`.
     */
    dayJob: { note: string; lines: string[] }
    /** Photos of Ain in public/: 4:5 for About, square for Contact. */
    portrait: { tall: string; square: string }
    workExperience: WorkExperience[]
    education: { title: string; school: string; period: string; note: string }[]
    /** Each links to the issuer's public verification page. */
    certifications: { name: string; issuer: string; url: string }[]
    skills: Record<string, string[]>
}

/** One thing a client can hire Ain for. */
export type Service = {
    /** Anchor on the Services page, e.g. `/services#web-app`. */
    id: string
    title: string
    /** What the client gets, in one line. */
    promise: string
    /** Where Ain has already done it. */
    proof: string
    /** Internal pages that back the proof up. */
    links: { label: string; href: string }[]
}

export type Services = {
    intro: string
    services: Service[]
    /** What comes with every project, whichever service it is. */
    included: { title: string; text: string }[]
    /** How a project runs, from the first message to after launch. */
    steps: { title: string; text: string }[]
}

export const siteProfile = profile as Profile
export const siteServices = services as Services
export const siteProjects = projects as Project[]

export function getProject(slug: string) {
    return siteProjects.find((project) => project.slug === slug)
}

export const caseStudyProjects = siteProjects.filter(
    (project) => project.caseStudy
)

/** Live projects a client can open and try, shown first. */
export const clientProjects = siteProjects.filter(
    (project): project is ClientProject =>
        Boolean(project.plain && project.image)
)

/** CLIs and infrastructure, written up for engineers. */
export const engineeringProjects = siteProjects.filter(
    (project) => !project.plain
)

export const statusLabel: Record<ProjectStatus, string> = {
    live: 'Live',
    development: 'In development',
    deprecated: 'Archived',
}

export const statusTone: Record<ProjectStatus, string> = {
    live: 'text-ok',
    development: 'text-accent',
    deprecated: 'text-faint',
}
