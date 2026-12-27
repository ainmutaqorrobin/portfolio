import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

const readJson = (file) =>
    JSON.parse(fs.readFileSync(path.resolve(process.cwd(), file), 'utf8'))

const projects = readJson('src/data/projects.json')
const profile = readJson('src/data/profile.json')
const services = readJson('src/data/services.json')
const statuses = new Set(['development', 'deprecated', 'live'])

test('projects.json contains the required project fields', () => {
    assert.ok(Array.isArray(projects), 'projects.json must export an array')
    assert.ok(
        projects.length > 0,
        'projects.json should contain at least one project'
    )

    for (const project of projects) {
        assert.match(project.slug, /^[a-z0-9-]+$/, `bad slug: ${project.slug}`)
        assert.equal(typeof project.name, 'string')
        assert.equal(typeof project.date, 'string')
        assert.equal(typeof project.tagline, 'string')
        assert.ok(Array.isArray(project.stack), 'stack must be an array')
        assert.ok(
            project.stack.length > 0,
            'stack must contain at least one item'
        )
        assert.ok(
            statuses.has(project.status),
            `invalid status: ${project.status}`
        )
        assert.equal(typeof project.githubRepo, 'string')
        assert.equal(typeof project.hostedLink, 'string')
        assert.ok(Array.isArray(project.summary), 'summary must be an array')
        assert.ok(
            project.summary.length > 0,
            'summary must contain at least one paragraph'
        )
        for (const paragraph of project.summary) {
            assert.equal(typeof paragraph, 'string')
        }
    }
})

test('every project has a detail page', () => {
    for (const project of projects) {
        assert.ok(project.caseStudy, `${project.slug} has no caseStudy`)
    }
})

test('project slugs are unique', () => {
    const slugs = projects.map((project) => project.slug)
    assert.equal(new Set(slugs).size, slugs.length)
})

test('project screenshots exist in public/', () => {
    for (const project of projects.filter((p) => p.image)) {
        const file = path.resolve(process.cwd(), 'public', `.${project.image}`)
        assert.ok(fs.existsSync(file), `missing image: ${project.image}`)
    }
})

test('case studies have every section the page renders', () => {
    for (const project of projects.filter((p) => p.caseStudy)) {
        const study = project.caseStudy
        const where = (key) => `${project.slug}: ${key}`
        for (const key of [
            'problem',
            'stackGroups',
            'decisions',
            'deploy',
            'lessons',
        ]) {
            assert.ok(
                Array.isArray(study[key]),
                where(`${key} must be an array`)
            )
        }
        assert.equal(typeof study.headline, 'string')

        const { diagram, flow } = study
        assert.equal(typeof diagram?.title, 'string', where('diagram'))
        const ids = new Set(diagram.nodes.map((node) => node.id))
        assert.equal(ids.size, diagram.nodes.length, where('duplicate node id'))
        const cells = new Set()
        for (const node of diagram.nodes) {
            assert.equal(typeof node.name, 'string')
            assert.equal(typeof node.detail, 'string')
            assert.ok(
                node.col >= 0 && node.col <= diagram.cols - 1,
                where(`${node.id} is outside the grid columns`)
            )
            assert.ok(
                node.row >= 0 && node.row < diagram.rows,
                where(`${node.id} is outside the grid rows`)
            )
            const cell = `${node.row}:${node.col}`
            assert.ok(!cells.has(cell), where(`two boxes share ${cell}`))
            cells.add(cell)
        }
        for (const edge of diagram.edges) {
            assert.ok(
                ids.has(edge.from),
                where(`edge from unknown ${edge.from}`)
            )
            assert.ok(ids.has(edge.to), where(`edge to unknown ${edge.to}`))
        }

        // The dot can only travel along arrows that are drawn.
        const linked = new Set(
            diagram.edges.flatMap(({ from, to }) => [
                `${from} ${to}`,
                `${to} ${from}`,
            ])
        )
        const { trace } = diagram
        assert.equal(typeof trace?.title, 'string', where('trace'))
        assert.ok(trace.steps.length > 1, where('trace has no steps'))
        const notes = trace.steps.map((step) => step.note)
        assert.equal(new Set(notes).size, notes.length, where('repeated note'))
        for (const { note, paths } of trace.steps) {
            assert.ok(note.length > 0, where('trace step without a note'))
            assert.ok(paths.length > 0, where(`no path: ${note}`))
            for (const path of paths) {
                assert.ok(path.length > 1, where(`path too short: ${note}`))
                for (let i = 1; i < path.length; i++) {
                    const hop = `${path[i - 1]} ${path[i]}`
                    assert.ok(linked.has(hop), where(`no arrow for ${hop}`))
                }
            }
        }

        assert.equal(typeof flow?.title, 'string', where('flow'))
        assert.ok(flow.states.length > 0, where('no flow states'))
        assert.equal(new Set(flow.states).size, flow.states.length)
        assert.ok(flow.steps.length > 0, where('no flow steps'))
    }
})

test('client-facing projects have a plain-language block and a live site', () => {
    const clientFacing = projects.filter((p) => p.plain)
    assert.equal(
        clientFacing.length,
        3,
        'Home and Work say "three" projects, and LiveProjects is laid out for three'
    )
    for (const project of clientFacing) {
        const where = (key) => `${project.slug}: plain.${key}`
        for (const key of ['summary', 'what', 'who', 'did']) {
            assert.equal(typeof project.plain[key], 'string', where(key))
            assert.ok(project.plain[key].length > 0, where(key))
        }
        assert.match(
            project.hostedLink,
            /^https:\/\//,
            `${project.slug} needs a live site for its "Try it" button`
        )
        assert.ok(project.image, `${project.slug} needs a screenshot`)
    }
})

test('the home page copy is all there', () => {
    for (const key of ['city', 'headline', 'tagline', 'status']) {
        assert.equal(typeof profile[key], 'string', key)
        assert.ok(profile[key].length > 0, key)
    }
    assert.equal(
        profile.layers.length,
        4,
        'the hero drawing is made of four slabs'
    )
    for (const layer of profile.layers) {
        for (const key of ['name', 'line', 'tag']) {
            assert.equal(typeof layer[key], 'string', `layer.${key}`)
            assert.ok(layer[key].length > 0, `layer.${key}`)
        }
    }
    assert.equal(typeof profile.dayJob.note, 'string')
    assert.ok(profile.dayJob.lines.length > 0, 'dayJob has no lines')
    for (const line of profile.dayJob.lines) {
        assert.equal(typeof line, 'string')
    }
})

test('the portraits exist in public/', () => {
    for (const key of ['tall', 'square']) {
        const image = profile.portrait[key]
        const file = path.resolve(process.cwd(), 'public', `.${image}`)
        assert.ok(fs.existsSync(file), `missing portrait: ${image}`)
    }
})

test('each service says what it is and links to where it was done', () => {
    const list = services.services
    assert.equal(list.length, 4, 'the home page grid is laid out for four')

    const ids = list.map((service) => service.id)
    assert.equal(new Set(ids).size, ids.length, 'service ids must be unique')

    // The pages a proof link may point at, plus every project page.
    const pages = new Set(['/work', '/experience', '/about', '/contact'])
    for (const project of projects) pages.add(`/work/${project.slug}`)

    for (const service of list) {
        // The id is the anchor in /services#id.
        assert.match(service.id, /^[a-z0-9-]+$/, `bad id: ${service.id}`)
        for (const key of ['title', 'promise', 'proof']) {
            assert.equal(typeof service[key], 'string', `${service.id}.${key}`)
            assert.ok(service[key].length > 0, `${service.id}.${key}`)
        }
        assert.ok(service.links.length > 0, `${service.id} has no proof link`)
        for (const link of service.links) {
            assert.equal(typeof link.label, 'string')
            assert.ok(
                pages.has(link.href),
                `${service.id} links to a page that does not exist: ${link.href}`
            )
        }
    }
})

test('the services page says how a project runs and what is included', () => {
    assert.equal(typeof services.intro, 'string')
    assert.ok(services.intro.length > 0)
    assert.equal(
        services.steps.length,
        5,
        'the steps grid is laid out for five'
    )
    assert.equal(services.included.length, 3, 'the grid is laid out for three')
    for (const item of [...services.steps, ...services.included]) {
        assert.equal(typeof item.title, 'string')
        assert.ok(item.title.length > 0)
        assert.equal(typeof item.text, 'string')
        assert.ok(item.text.length > 0, `${item.title} has no text`)
    }
})

test('the share images exist in public/', () => {
    for (const image of ['og-image.png', 'og-services.png']) {
        const file = path.resolve(process.cwd(), 'public', image)
        assert.ok(fs.existsSync(file), `missing ${image}: run npm run og`)
    }
})

// Shell commands may need a semicolon, so `deploy` steps are left out.
const copyStrings = (value, key = '') => {
    if (key === 'deploy') return []
    if (typeof value === 'string') return [value]
    if (Array.isArray(value)) return value.flatMap((item) => copyStrings(item))
    if (value && typeof value === 'object') {
        return Object.entries(value).flatMap(([k, v]) => copyStrings(v, k))
    }
    return []
}

test('copy avoids em dashes and semicolons', () => {
    const copy = [
        ...copyStrings(profile),
        ...copyStrings(projects),
        ...copyStrings(services),
    ]
    for (const text of copy) {
        assert.doesNotMatch(text, /[—;]/, `reword: ${text.slice(0, 80)}`)
    }
})

test('every certification links to a verification page', () => {
    for (const cert of profile.certifications) {
        assert.equal(typeof cert.name, 'string')
        assert.equal(typeof cert.issuer, 'string')
        assert.match(cert.url, /^https:\/\//, `${cert.name} has no https link`)
    }
})

test('the resume download exists', () => {
    const file = path.resolve(process.cwd(), 'public', `.${profile.resume.pdf}`)
    assert.ok(fs.existsSync(file), `missing resume: ${profile.resume.pdf}`)
})

test('profile.json work history is newest first', () => {
    assert.ok(profile.workExperience.length > 0)
    for (const job of profile.workExperience) {
        assert.match(job.period, /^[A-Z][a-z]{2} \d{4} - /, job.company)
        assert.ok(job.highlights.length > 0, `${job.company} has no highlights`)
    }
    assert.match(profile.workExperience[0].period, /Present$/)
})
