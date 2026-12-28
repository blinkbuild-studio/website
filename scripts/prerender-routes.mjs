// Generates real static HTTP 200 HTML files for every public route in dist/
// so Googlebot, Bingbot, social link previews, and AI answer engines receive
// full SEO metadata, JSON-LD schema, and crawlable semantic HTML immediately.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { services } from '../src/data/services.ts'
import { projects } from '../src/data/projects.ts'
import { site } from '../src/data/site.ts'

const SITE_URL = site.url
const BASE_PATH = '/website'
const distDir = fileURLToPath(new URL('../dist', import.meta.url))
const postsDir = fileURLToPath(new URL('../public/data/posts', import.meta.url))
const blogIndexPath = fileURLToPath(new URL('../public/data/blog-index.json', import.meta.url))
const blogIndex = JSON.parse(readFileSync(blogIndexPath, 'utf-8'))
const blogPosts = blogIndex.map((item) => JSON.parse(readFileSync(`${postsDir}/${item.slug}.json`, 'utf-8')))
const template = readFileSync(`${distDir}/index.html`, 'utf-8')

function esc(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function orgSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: site.name,
    url: SITE_URL,
    logo: `${SITE_URL}/logo-512.png`,
    description: site.description,
    areaServed: ['Jaipur', 'Rajasthan', 'India'],
    address: {
      '@type': 'PostalAddress',
      addressLocality: site.location.city,
      addressRegion: site.location.state,
      addressCountry: site.location.country,
    },
    email: site.email,
    sameAs: [site.social.instagram],
  }
}

function breadcrumbSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  }
}

function renderHtml({ title, description, path, ogType = 'website', image = 'images/og/site.jpg', jsonLd = [], bodyHtml = '' }) {
  const fullTitle = title.includes(site.name) ? title : `${title} | ${site.name}`
  const canonical = `${SITE_URL}${path}`
  const ogImage = image ? `${SITE_URL}/${image.replace(/^\//, '')}` : ''
  const ldTags = jsonLd
    .map((obj) => `<script data-pre type="application/ld+json">${JSON.stringify(obj)}</script>`)
    .join('\n    ')

  const headInject = [
    `<link data-pre rel="canonical" href="${esc(canonical)}" />`,
    `<meta data-pre property="og:type" content="${esc(ogType)}" />`,
    `<meta data-pre property="og:title" content="${esc(fullTitle)}" />`,
    `<meta data-pre property="og:description" content="${esc(description)}" />`,
    `<meta data-pre property="og:url" content="${esc(canonical)}" />`,
    `<meta data-pre property="og:site_name" content="${esc(site.name)}" />`,
    ogImage ? `<meta data-pre property="og:image" content="${esc(ogImage)}" />` : '',
    `<meta data-pre name="twitter:card" content="${ogImage ? 'summary_large_image' : 'summary'}" />`,
    `<meta data-pre name="twitter:title" content="${esc(fullTitle)}" />`,
    `<meta data-pre name="twitter:description" content="${esc(description)}" />`,
    ogImage ? `<meta data-pre name="twitter:image" content="${esc(ogImage)}" />` : '',
    ldTags,
  ]
    .filter(Boolean)
    .join('\n    ')

  let html = template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(fullTitle)}</title>`)
    .replace(
      /<meta\s+name="description"[\s\S]*?\/>/,
      `<meta data-pre name="description" content="${esc(description)}" />`,
    )
    .replace('</head>', `    ${headInject}\n  </head>`)

  if (bodyHtml) {
    html = html.replace('<div id="root"></div>', `<div id="root">${bodyHtml}</div>`)
  }
  return html
}

function writeRoute(routePath, html) {
  const clean = routePath.replace(/^\/+|\/+$/g, '')
  const outPath = clean ? `${distDir}/${clean}/index.html` : `${distDir}/index.html`
  mkdirSync(dirname(outPath), { recursive: true })
  writeFileSync(outPath, html, 'utf-8')
}

let count = 0

// 0. Home page. The app shell itself also serves unknown addresses through 404.html, so it keeps the home content.
writeRoute(
  '/',
  renderHtml({
    title: `${site.name} | Software Development & Digital Marketing in Jaipur`,
    description:
      'blinkbuild.studio builds custom software, modern websites and digital products, and runs strategic digital marketing for businesses in Jaipur, across India, and internationally.',
    path: '/',
    jsonLd: [orgSchema(), { '@context': 'https://schema.org', '@type': 'WebSite', name: site.name, url: SITE_URL }],
    bodyHtml: `<main class="pre"><h1>We build websites people want to explore.</h1><p>3D websites, apps, CRM and business software for growing companies, plus the marketing that brings customers to them.</p><h2>Services</h2><ul>${services.map((x) => `<li><a href="${BASE_PATH}/${x.slug}/">${esc(x.title)}</a></li>`).join('')}</ul><h2>Demos</h2><ul>${projects.map((x) => `<li><a href="${BASE_PATH}/portfolio/${x.slug}/">${esc(x.name)}</a></li>`).join('')}</ul></main>`,
  }),
)
count++

// 1. Static core pages
const staticPages = [
  {
    path: '/about/',
    title: 'About',
    description: 'Learn about blinkbuild.studio — a Jaipur-based software engineering and digital marketing studio serving businesses across India and globally.',
    h1: 'One person for the code and the customers',
  },
  {
    path: '/services/',
    title: 'Services',
    description: 'Custom software development, modern websites, web & mobile applications, CRM/ERP automation, SEO, and social media marketing.',
    h1: 'Software that runs the business, marketing that grows it',
  },
  {
    path: '/portfolio/',
    title: 'Demos you can use',
    description: 'Explore live interactive demos across CRM SaaS, e-commerce, healthcare, real estate, hospitality, and e-learning built by blinkbuild.studio.',
    h1: 'Try before you talk to us',
  },
  {
    path: '/plan/',
    title: 'Plan your project',
    description: 'Choose your business and what you need, and get a clear written brief for your website, app or software. A quote follows after we read it.',
    h1: 'Plan your project',
  },
  {
    path: '/contact/',
    title: 'Contact',
    description: 'Start a conversation with blinkbuild.studio about your custom software, website development, or digital marketing project.',
    h1: 'Tell us what you want to build',
  },
  {
    path: '/website-development-company-jaipur/',
    title: 'Website Development Company in Jaipur',
    description: 'Modern, fast, SEO-ready websites and custom web applications built in Jaipur, Rajasthan for local, national, and global businesses.',
    h1: 'Website development and digital marketing in Jaipur',
  },
  {
    path: '/privacy-policy/',
    title: 'Privacy Policy',
    description: 'Privacy policy for blinkbuild.studio.',
    h1: 'Privacy Policy',
  },
  {
    path: '/terms-and-conditions/',
    title: 'Terms & Conditions',
    description: 'Terms and conditions for blinkbuild.studio.',
    h1: 'Terms & Conditions',
  },
]

for (const page of staticPages) {
  const html = renderHtml({
    title: page.title,
    description: page.description,
    path: page.path,
    jsonLd: [orgSchema(), breadcrumbSchema([{ name: 'Home', path: '/' }, { name: page.h1, path: page.path }])],
    bodyHtml: `<main class="pre"><h1>${esc(page.h1)}</h1><p>${esc(page.description)}</p></main>`,
  })
  writeRoute(page.path, html)
  count++
}

// 2. Blog index page with crawlable links to all articles
const sortedPosts = [...blogPosts].sort((a, b) => b.date.localeCompare(a.date))
const blogListItems = sortedPosts
  .map(
    (p) =>
      `<li><a href="${BASE_PATH}/blog/${esc(p.slug)}/">${esc(p.title)}</a> — ${esc(p.excerpt)}</li>`,
  )
  .join('')

writeRoute(
  '/blog/',
  renderHtml({
    title: 'Blog',
    description: `${blogPosts.length} practical, original articles on web development, custom software, SaaS, CRM automation, local SEO, and digital marketing.`,
    path: '/blog/',
    jsonLd: [orgSchema(), breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog/' }])],
    bodyHtml: `<main class="pre"><h1>Find an answer for your business</h1><ul class="links">${blogListItems}</ul></main>`,
  }),
)
count++

// 3. Individual blog posts with full semantic article HTML + Article + FAQPage schema
for (const post of blogPosts) {
  const path = `/blog/${post.slug}/`
  const articleLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.metaDescription,
    datePublished: post.date,
    author: { '@type': 'Organization', name: post.author },
    publisher: { '@type': 'Organization', name: site.name, url: SITE_URL },
    mainEntityOfPage: `${SITE_URL}${path}`,
  }
  const schemas = [
    orgSchema(),
    articleLd,
    breadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Blog', path: '/blog/' },
      { name: post.title, path },
    ]),
  ]
  if (post.faqs && post.faqs.length > 0) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: post.faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    })
  }

  const sectionsHtml = post.sections
    .map((s) => {
      const h = s.heading ? `<h2>${esc(s.heading)}</h2>` : ''
      const ps = s.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('')
      return `<section>${h}${ps}</section>`
    })
    .join('')

  const takeawaysHtml =
    post.keyTakeaways && post.keyTakeaways.length > 0
      ? `<aside><h2>Key Takeaways</h2><ul>${post.keyTakeaways.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></aside>`
      : ''

  const checklistHtml =
    post.checklist && post.checklist.length > 0
      ? `<section><h2>Actionable Implementation Checklist</h2><ol>${post.checklist.map((c) => `<li>${esc(c)}</li>`).join('')}</ol></section>`
      : ''

  const faqHtml =
    post.faqs && post.faqs.length > 0
      ? `<section><h2>Frequently Asked Questions</h2>${post.faqs
          .map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`)
          .join('')}</section>`
      : ''

  const relatedLinks = post.related
    .map((slug) => {
      const target = blogPosts.find((p) => p.slug === slug)
      return target ? `<li><a href="${BASE_PATH}/blog/${esc(target.slug)}/">${esc(target.title)}</a></li>` : ''
    })
    .filter(Boolean)
    .join('')

  const bodyHtml = `<main class="pre"><article><h1>${esc(post.title)}</h1><p>${esc(post.excerpt)}</p>${takeawaysHtml}${sectionsHtml}${checklistHtml}${faqHtml}${
    relatedLinks ? `<aside><h2>Related Articles</h2><ul>${relatedLinks}</ul></aside>` : ''
  }</article></main>`

  writeRoute(
    path,
    renderHtml({
      title: post.title,
      description: post.metaDescription,
      path,
      ogType: 'article',
      image: 'images/og/blog.jpg',
      jsonLd: schemas,
      bodyHtml,
    }),
  )
  count++
}

// 4. Service pages
for (const service of services) {
  const path = `/${service.slug}/`
  const serviceLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    serviceType: service.title,
    description: service.metaDescription,
    provider: { '@type': 'ProfessionalService', name: site.name, url: SITE_URL },
    areaServed: ['Jaipur', 'Rajasthan', 'India'],
    url: `${SITE_URL}${path}`,
  }
  writeRoute(
    path,
    renderHtml({
      title: service.title,
      description: service.metaDescription,
      path,
      jsonLd: [
        orgSchema(),
        serviceLd,
        breadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Services', path: '/services/' },
          { name: service.title, path },
        ]),
      ],
      bodyHtml: `<main class="pre"><h1>${esc(service.title)}: ${esc(service.heroHeadline)}</h1>${service.intro.map((p) => `<p>${esc(p)}</p>`).join('')}<h2>What we do</h2><ul>${service.solutions.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></main>`,
    }),
  )
  count++
}

// 5. Portfolio project pages
for (const project of projects) {
  const path = `/portfolio/${project.slug}/`
  const title = `${project.name}: ${project.industry} demo`
  const desc = project.shortDescription || project.description || project.name
  writeRoute(
    path,
    renderHtml({
      title,
      description: desc,
      path,
      image: project.image,
      jsonLd: [
        orgSchema(),
        breadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Demos', path: '/portfolio/' },
          { name: project.name, path },
        ]),
      ],
      bodyHtml: `<main class="pre"><h1>${esc(project.name)}</h1><p>${esc(desc)}</p><p>${esc(project.description || '')}</p></main>`,
    }),
  )
  count++
}

console.log(`Pre-rendered ${count} static HTTP 200 HTML routes into dist/`)
