// Build-time prerender for the public routes.
// Runs after `vite build`. Writes real HTML (title, meta, canonical and
// readable content) for every public route so crawlers that do not run
// JavaScript still see the page. React replaces the static block on mount.
//
// Runs from the project root: node scripts/prerender.mjs

import { readFile, writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'

const ROOT = process.cwd()
const DIST = path.join(ROOT, 'dist')

const esc = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

function replaceMeta(html, keyAttr, key, value) {
  const re = new RegExp(`(<meta\\s+${keyAttr}="${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"\\s+content=")[^"]*(")`, 'i')
  return html.replace(re, `$1${esc(value)}$2`)
}

async function loadData() {
  try {
    const dotenv = await import('dotenv')
    dotenv.config()
    if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL not set')
    const { Pool } = await import('pg')
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_URL.includes('neon.tech') ? { rejectUnauthorized: false } : undefined,
    })
    const result = await pool.query('SELECT key, value FROM portfolio_content')
    await pool.end()
    const data = {}
    for (const row of result.rows) data[row.key] = row.value
    return normalize(data)
  } catch (err) {
    console.warn('prerender: database read failed, using data.json fallback:', err.message)
    return normalize(await readFallbackJson())
  }
}

async function readFallbackJson() {
  const raw = JSON.parse(await readFile(path.join(ROOT, 'data.json'), 'utf8'))
  return {
    profile: {
      name: raw.home?.name || 'Lay Mankad',
      headline: `${raw.home?.tagline || 'Web Development'} | Web Developer`,
      intro: raw.home?.bio || '',
      location: 'Bengaluru, Karnataka',
      email: 'laymankad02@gmail.com',
    },
    education: [],
    experience: [],
    skills: (raw.skills || []).map((s) => ({ id: s.id, name: s.name, category: 'Skills' })),
    skillCategories: ['Skills'],
    projects: (raw.projects || []).map((p) => ({
      id: p.id,
      title: p.title,
      category: p.badge,
      description: p.description,
      liveDemo: p.link && p.link !== '#' ? p.link : null,
      stack: p.tags || [],
    })),
    certificates: (raw.certificates || []).map((c) => ({
      id: c.id,
      title: c.title,
      kind: c.category === 'tech' ? 'technical' : 'non-technical',
    })),
    extracurriculars: (raw.extracurricular || []).map((e) => ({ id: e.id, title: e.title, description: e.description })),
    socialLinks: (raw.home?.socials || [])
      .filter((s) => typeof s.url === 'string' && s.url.startsWith('http'))
      .map((s) => ({ id: s.id, name: s.name, url: s.url })),
  }
}

function normalize(data) {
  return {
    profile: data.profile || {},
    education: data.education || [],
    experience: data.experience || [],
    skills: data.skills || [],
    skillCategories: data.skillCategories || [],
    projects: data.projects || [],
    certificates: data.certificates || [],
    extracurriculars: data.extracurriculars || [],
    socialLinks: data.socialLinks || [],
  }
}

function skillsHtml(d, heading = 'h3') {
  const categories = d.skillCategories.length ? d.skillCategories : [...new Set(d.skills.map((s) => s.category).filter(Boolean))]
  return categories
    .map((cat) => {
      const items = d.skills.filter((s) => s.category === cat)
      if (!items.length) return ''
      return `<${heading}>${esc(cat)}</${heading}><ul>${items.map((s) => `<li>${esc(s.name)}</li>`).join('')}</ul>`
    })
    .join('')
}

function projectsHtml(d, headingLevel = 'h2') {
  if (!d.projects.length) return ''
  return `<section><${headingLevel}>Projects</${headingLevel}>${d.projects
    .map((p) => {
      const link = p.liveDemo ? ` <a href="${esc(p.liveDemo)}" rel="noopener noreferrer">View live project</a>` : ''
      const stack = (p.stack || []).length ? `<p>Stack: ${esc((p.stack || []).join(', '))}</p>` : ''
      return `<article><h3>${esc(p.title)}</h3><p>${esc(p.description || p.overview || '')}</p>${stack}${link}</article>`
    })
    .join('')}</section>`
}

function experienceHtml(d) {
  if (!d.experience.length) return ''
  return `<section><h2>Experience</h2>${d.experience
    .map(
      (e) =>
        `<article><h3>${esc(e.title)} — ${esc(e.company)}</h3><p>${esc(e.type || '')}${e.location ? ` · ${esc(e.location)}` : ''}${e.start ? ` · ${esc(e.start)} – ${esc(e.end || 'Present')}` : ''}</p></article>`,
    )
    .join('')}</section>`
}

function educationHtml(d) {
  if (!d.education.length) return ''
  return `<section><h2>Education</h2>${d.education
    .map(
      (e) =>
        `<article><h3>${esc(e.degree)}${e.field ? ` (${esc(e.field)})` : ''}</h3><p>${esc(e.institution || '')}${e.location ? `, ${esc(e.location)}` : ''}${e.status ? ` · ${esc(e.status)}` : ''}</p></article>`,
    )
    .join('')}</section>`
}

function certificatesHtml(d) {
  if (!d.certificates.length) return ''
  return `<section><h2>Certificates and Awards</h2><ul>${d.certificates.map((c) => `<li>${esc(c.title)}</li>`).join('')}</ul></section>`
}

function extracurricularHtml(d) {
  if (!d.extracurriculars.length) return ''
  return `<section><h2>Extracurriculars</h2>${d.extracurriculars
    .map((e) => `<article><h3>${esc(e.title)}</h3><p>${esc(e.description || '')}</p></article>`)
    .join('')}</section>`
}

function contactLinksHtml(d) {
  const links = []
  if (d.profile.email) links.push(`<li>Email: <a href="mailto:${esc(d.profile.email)}">${esc(d.profile.email)}</a></li>`)
  for (const s of d.socialLinks) {
    links.push(`<li><a href="${esc(s.url)}" rel="noopener noreferrer">${esc(s.name)}</a></li>`)
  }
  return links.join('')
}

function contentFor(route, d) {
  const p = d.profile
  const name = p.name || 'Lay Mankad'
  const base = '<div data-prerender="1"><main>'

  if (route === '/') {
    return `${base}
<article>
<h1>${esc(name)} — Web Developer in Bengaluru</h1>
<p>${esc(p.headline || 'Web Developer')}</p>
<p>${esc(p.location || 'Bengaluru, Karnataka, India')}</p>
<p>${esc(p.intro || '')}</p>
</article>
<section><h2>About Lay Mankad</h2>
<p>I'm Lay Mankad, a web developer based in Bengaluru, Karnataka, India. I build responsive websites, full-stack web applications and clean user interfaces. I completed my BCA at GLS University, Ahmedabad (Gujarat) and I am pursuing my MSc in Computer Science at SRM University, Chennai.</p>
<p>I take freelance and full-time work across India. My services include full-stack web apps, responsive front-end development, PHP and MySQL backends, Node.js APIs, Python automation and landing pages.</p>
</section>
<section><h2>Services</h2><ul>
<li>Full-stack web applications</li>
<li>Responsive front-end development</li>
<li>PHP and MySQL backends</li>
<li>Node.js APIs</li>
<li>Python automation</li>
<li>Landing pages</li>
</ul></section>
<section><h2>Skills</h2>${skillsHtml(d)}</section>
${projectsHtml(d)}
${experienceHtml(d)}
${educationHtml(d)}
${certificatesHtml(d)}
${extracurricularHtml(d)}
<section><h2>Contact</h2><ul>${contactLinksHtml(d)}</ul></section>
</main></div>`
  }

  if (route === '/skills') {
    return `${base}<h1>Skills</h1><p>Technical and professional skills of Lay Mankad, web developer in Bengaluru.</p>${skillsHtml(d, 'h2')}</main></div>`
  }
  if (route === '/projects') {
    return `${base}<h1>Projects</h1><p>Selected web development and AI projects by Lay Mankad, web developer in Bengaluru.</p>${d.projects
      .map((pr) => {
        const link = pr.liveDemo ? ` <a href="${esc(pr.liveDemo)}" rel="noopener noreferrer">View live project</a>` : ''
        const stack = (pr.stack || []).length ? `<p>Stack: ${esc((pr.stack || []).join(', '))}</p>` : ''
        return `<article><h2>${esc(pr.title)}</h2><p>${esc(pr.description || pr.overview || '')}</p>${stack}${link}</article>`
      })
      .join('')}</main></div>`
  }
  if (route === '/experience') {
    return `${base}<h1>Experience</h1><p>Internships, full-time roles and freelance web development work by Lay Mankad in India.</p>${d.experience
      .map(
        (e) =>
          `<article><h2>${esc(e.title)} — ${esc(e.company)}</h2><p>${esc(e.type || '')}${e.location ? ` · ${esc(e.location)}` : ''}${e.start ? ` · ${esc(e.start)} – ${esc(e.end || 'Present')}` : ''}</p></article>`,
      )
      .join('')}</main></div>`
  }
  if (route === '/certificates') {
    return `${base}<h1>Certificates and Awards</h1>${certificatesHtml(d)}</main></div>`
  }
  if (route === '/extracurricular') {
    return `${base}<h1>Extracurriculars</h1>${extracurricularHtml(d)}</main></div>`
  }
  if (route === '/contact') {
    return `${base}<h1>Contact Lay Mankad</h1><p>Web developer in Bengaluru, India. Open to full stack, frontend and freelance work across India.</p><ul>${contactLinksHtml(d)}</ul></main></div>`
  }
  return `${base}</main></div>`
}

async function main() {
  const seo = JSON.parse(await readFile(path.join(ROOT, 'src', 'data', 'seo.json'), 'utf8'))
  const template = await readFile(path.join(DIST, 'index.html'), 'utf8')
  const data = await loadData()

  for (const [route, meta] of Object.entries(seo.pages)) {
    const canonical = `${seo.siteUrl}${route === '/' ? '/' : route}`
    let html = template
    html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${esc(meta.title)}</title>`)
    html = replaceMeta(html, 'name', 'description', meta.desc)
    html = replaceMeta(html, 'property', 'og:title', meta.title)
    html = replaceMeta(html, 'property', 'og:description', meta.desc)
    html = replaceMeta(html, 'property', 'og:url', canonical)
    html = replaceMeta(html, 'name', 'twitter:title', meta.title)
    html = replaceMeta(html, 'name', 'twitter:description', meta.desc)
    html = html.replace(/(<link\s+rel="canonical"\s+href=")[^"]*(")/i, `$1${esc(canonical)}$2`)

    // The GitHub Pages build is a mirror only. Keep it out of search indexes so
    // the main domain is the single indexed copy.
    if (process.env.GITHUB_PAGES === 'true') {
      html = html.replace('</head>', '    <meta name="robots" content="noindex, follow" />\n  </head>')
    }

    // Optional Search Console HTML-tag verification (set GOOGLE_SITE_VERIFICATION).
    const gscVerification = (process.env.GOOGLE_SITE_VERIFICATION || '').trim()
    if (gscVerification) {
      html = html.replace('</head>', `    <meta name="google-site-verification" content="${esc(gscVerification)}" />\n  </head>`)
    }

    const content = contentFor(route, data)
    html = html.replace('<div id="root"></div>', `<div id="root">${content}</div>`)

    if (route === '/') {
      await writeFile(path.join(DIST, 'index.html'), html, 'utf8')
    } else {
      const dir = path.join(DIST, route.replace(/^\//, ''))
      await mkdir(dir, { recursive: true })
      await writeFile(path.join(dir, 'index.html'), html, 'utf8')
    }
    console.log(`prerender: ${route}`)
  }
}

main().catch((err) => {
  console.error('prerender failed:', err)
  process.exit(1)
})
