// Generates the complete 1,000-article deep B2B blog library:
// - 168 hand-authored core & cluster articles (enriched with deep takeaways, checklists, pitfalls & FAQs)
// - 832 industry-tailored deep B2B solution guides (26 industries x 32 angles, 7 sections + 4 FAQs each)
// Outputs:
// - public/data/blog-index.json (lightweight index metadata for fast search/filtering/pagination)
// - public/data/posts/<slug>.json (per-article deep JSON loaded on-demand)
// - public/images/blog/<slug>.svg (one light title card per article)
import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { blogPosts as authoredPosts } from '../src/data/blog.ts'

const dataDir = fileURLToPath(new URL('../public/data', import.meta.url))
const postsDir = fileURLToPath(new URL('../public/data/posts', import.meta.url))
const imgDir = fileURLToPath(new URL('../public/images/blog', import.meta.url))

mkdirSync(dataDir, { recursive: true })
mkdirSync(postsDir, { recursive: true })
mkdirSync(imgDir, { recursive: true })

const CATEGORY_PLAYBOOK = {
  'Web Development': {
    deliverables: 'clean semantic HTML pre-rendered for instant HTTP 200 crawling, compressed WebP/SVG visuals, mobile-first typography and thumb-friendly tap targets, clear above-the-fold positioning, and frictionless inquiry forms connected directly to email and WhatsApp',
    pitfalls: [
      'Launching a visually busy homepage that hides what the business actually offers behind slow animations or vague slogans.',
      'Forgetting mobile data speeds and shipping multi-megabyte uncompressed images that push LCP past 4 seconds.',
      'Skipping canonical tags, XML sitemaps, and static HTML pre-rendering so subpages silently fail to index on Google.',
      'Hiding contact buttons on a single buried page instead of placing calm, contextual CTAs right where buyer questions are answered.',
    ],
    kpis: 'mobile Core Web Vitals (LCP under 2.5s, CLS near 0), organic impressions and clicks in Google Search Console, bounce rate on key service pages, and completed form or WhatsApp inquiries per 100 visitors',
    checklist: [
      'Audit mobile load speed on 4G data and compress every photo to WebP or SVG.',
      'Verify above-the-fold headline clearly states your service, audience, and primary CTA.',
      'Confirm every service and blog URL returns HTTP 200 with unique title, meta description, and canonical tag.',
      'Test inquiry forms, WhatsApp links, and phone buttons end-to-end on both Android and iOS.',
      'Submit your live XML sitemap in Google Search Console and review indexing monthly.',
    ],
  },
  'Software Development': {
    deliverables: 'a normalized relational database (such as PostgreSQL) as a single source of truth, clean role-based access control (RBAC), responsive desktop and mobile screens, filterable search tables, automated PDF/CSV exports, and automated daily encrypted backups',
    pitfalls: [
      'Trying to build every Phase 2 and Phase 3 wishlist feature in Version 1, which stretches timelines and delays real team feedback.',
      'Skipping discovery around how staff actually handle edge cases, resulting in software that looks neat but forces awkward workarounds.',
      'Sharing one admin login across the entire team instead of enforcing clean role-based permissions and activity audit logs.',
      'Deploying without a staging environment or automated backups, turning routine updates into stressful downtime.',
    ],
    kpis: 'weekly staff hours saved on manual data entry, reduction in order or billing errors, average lead or ticket response time, daily active staff adoption rate, and zero unplanned downtime',
    checklist: [
      'Document your current manual workflow step by step and circle the top 2 bottlenecks.',
      'Separate Day-1 must-have modules from Phase-2 enhancements before coding begins.',
      'Define exact user roles (Admin, Manager, Staff, Client) and export permissions upfront.',
      'Review real working progress every week on a live staging link before final rollout.',
      'Confirm automated daily cloud backups, Git repository ownership, and post-launch support terms.',
    ],
  },
  'AI & Automation': {
    deliverables: 'secure HTTPS webhook endpoints with signature verification, structured API bridges between website forms, WhatsApp Business API, CRM, and billing, automated follow-up reminders, and human-in-the-loop review screens for financial or customer-facing outputs',
    pitfalls: [
      'Automating a messy, undefined manual process without simplifying the stages first—which only creates faster confusion.',
      'Using unofficial bulk-messaging scripts instead of the official WhatsApp Business API, risking sudden account bans.',
      'Letting AI assistants guess answers on pricing or policies instead of grounding them strictly in verified business documentation.',
      'Failing to log failed webhook deliveries or add clean fallback notifications when a third-party service hiccups.',
    ],
    kpis: 'median lead response time (aiming for under 5 minutes), percentage of follow-ups completed on schedule, hours recovered from repetitive copy-pasting, and error-free sync rate across connected tools',
    checklist: [
      'List every workflow where staff currently copy-paste or export/import CSVs between two tools.',
      'Connect website inquiry forms directly to your CRM and instant team alerts via webhooks.',
      'Configure approved, opt-in WhatsApp Business API templates for acknowledgments and reminders.',
      'Add human approval checkpoints on invoices, quotes, or high-value customer communications.',
      'Monitor automation logs weekly during the first month to refine edge cases smoothly.',
    ],
  },
  'Digital Marketing': {
    deliverables: 'a clear content-pillar calendar balancing education, proof, and lead invitations, searchable captions and SEO topic clusters, consistent visual identity across website and social graphics, frictionless DM keyword workflows, and monthly conversion tracking',
    pitfalls: [
      'Posting inconsistently for two weeks and then disappearing for two months whenever client delivery gets busy.',
      'Chasing vanity likes or irrelevant viral trends instead of speaking directly to real buyer bottlenecks and decision-stage questions.',
      'Treating Instagram, SEO, and the website as disconnected islands with broken bio links or mismatched messaging.',
      'Measuring only impressions while ignoring saves, shares, profile visits, website clicks, and qualified DMs.',
    ],
    kpis: 'saves and shares per post, non-follower organic reach, profile-to-website click rate, qualified DM keyword conversations, organic Google Search Console clicks, and booked discovery calls',
    checklist: [
      'Lock 4–6 repeatable content pillars aligned directly with your highest-margin services.',
      'Align your Instagram bio, Story Highlights, and website hero messaging around one clear offer.',
      'Repurpose every in-depth SEO blog guide into an educational carousel, single graphic, and Story poll.',
      'Set up clear one-word DM keyword replies and respond to warm inquiries within 2–4 business hours.',
      'Run a 30-minute month-end review of saves, Search Console queries, and actual leads generated.',
    ],
  },
  'Local Business': {
    deliverables: 'a fully verified and active Google Business Profile, consistent Name/Address/Phone (NAP) details across the web, dedicated fast-loading local service pages, clear Google Maps and click-to-call buttons, and an ethical system for earning and replying to genuine customer reviews',
    pitfalls: [
      'Leaving Google Business Profile hours, categories, or photos outdated while competitors stay active every month.',
      'Uploading heavy PDF menus, brochures, or unoptimized photos that stall on local mobile networks.',
      'Relying 100% on third-party aggregator apps without building an owned website for direct, commission-free inquiries.',
      'Ignoring customer reviews instead of replying politely and specifically to build public buyer trust.',
    ],
    kpis: 'Google Business Profile calls, direction taps, and website clicks, local pack rankings for city + service keywords, direct WhatsApp inquiries, and steady growth in authentic customer reviews',
    checklist: [
      'Audit your Google Business Profile primary category, services list, hours, and recent photos.',
      'Ensure Name, Address, and Phone match identically across your website footer, Google, and socials.',
      'Add dedicated local service pages written naturally for your city and surrounding region.',
      'Make tap-to-call, Google Maps directions, and WhatsApp inquiry buttons visible immediately on mobile.',
      'Send a polite direct Google review link after every successful client delivery and reply to all reviews.',
    ],
  },
  'Business Tips': {
    deliverables: 'a clear 1-page business requirements brief, phased quarterly milestones, unambiguous ownership of domains, Git repositories, and analytics accounts, weekly live staging reviews, and objective ROI metrics tied to hours saved or leads won',
    pitfalls: [
      'Choosing a software or marketing partner purely on the lowest upfront quote without checking code ownership or post-launch support.',
      'Attempting to overhaul website, CRM, ERP, SEO, and social media simultaneously instead of sequencing by quarter.',
      'Letting a vendor register your domain, hosting, or Search Console under a personal email you do not control.',
      'Skipping quarterly digital checkups until a broken form or expired SSL silently costs weeks of leads.',
    ],
    kpis: 'on-time milestone delivery, clear code and asset ownership, measurable payback in recovered team hours or inbound inquiries, and predictable quarterly digital maintenance',
    checklist: [
      'Write a crisp 1-page brief covering business goal, user roles, must-haves, and target launch window.',
      'Confirm your company directly owns its domain registrar, GitHub organization, and Google accounts.',
      'Structure projects into short 1- to 2-week reviewable milestones deployed on live staging links.',
      'Define one primary success metric (hours saved or qualified inquiries) before kickoff.',
      'Schedule a 30-minute quarterly digital audit to test forms, speed, backups, and SEO health.',
    ],
  },
}

const INDUSTRIES = [
  { slug: 'clinics-and-hospitals', name: 'Clinics & Hospitals', buyer: 'patients and medical directors', workflow: 'appointment booking, doctor schedules, and digital patient records', market: 'Jaipur and across India' },
  { slug: 'dental-practices', name: 'Dental Practices', buyer: 'new dental patients', workflow: 'chair-slot scheduling, treatment follow-ups, and recall reminders', market: 'local Indian neighborhoods' },
  { slug: 'diagnostic-labs', name: 'Diagnostic Labs', buyer: 'patients and referring doctors', workflow: 'home sample collection, test packages, and secure PDF lab reports', market: 'Jaipur, Rajasthan, and pan-India' },
  { slug: 'real-estate-developers', name: 'Real Estate Developers', buyer: 'homebuyers and property investors', workflow: 'project filtering, brochure downloads, site-visit booking, and broker CRMs', market: 'fast-growing Indian cities' },
  { slug: 'boutique-hotels-and-resorts', name: 'Boutique Hotels & Resorts', buyer: 'direct travelers and wedding planners', workflow: 'room galleries, direct rate inquiries, and concierge WhatsApp booking', market: 'Jaipur, Rajasthan, and global travelers' },
  { slug: 'restaurants-and-cafes', name: 'Restaurants & Cafes', buyer: 'local diners and catering clients', workflow: 'fast mobile HTML menus, table reservations, and event inquiries', market: 'urban local markets' },
  { slug: 'coaching-institutes', name: 'Coaching Institutes & Academies', buyer: 'students and parents', workflow: 'batch enrollments, fee tracking, study materials, and student portals', market: 'Jaipur and across India' },
  { slug: 'jewelry-and-gems-brands', name: 'Jewelry & Gems Brands', buyer: 'retail and international wholesale buyers', workflow: 'high-res product catalogs, custom order inquiries, and private lookbooks', market: 'Jaipur and global markets' },
  { slug: 'textile-and-apparel-exporters', name: 'Textile & Apparel Exporters', buyer: 'international retail buyers', workflow: 'seasonal B2B catalogs, MOQ filtering, and sample RFQ tracking', market: 'India and international export markets' },
  { slug: 'furniture-and-home-decor', name: 'Furniture & Home Decor Brands', buyer: 'homeowners and interior studios', workflow: 'filterable product catalogs, custom dimension quotes, and dispatch tracking', market: 'Jaipur, India, and overseas' },
  { slug: 'manufacturing-units', name: 'Manufacturing Units', buyer: 'industrial distributors and B2B buyers', workflow: 'production batch logs, quality checks, purchase orders, and dealer portals', market: 'industrial hubs across India' },
  { slug: 'wholesale-distributors', name: 'Wholesale Distributors', buyer: 'retail dealers and stockists', workflow: 'tier pricing, bulk reorders, live stock alerts, and GST invoicing', market: 'regional and national supply chains' },
  { slug: 'logistics-and-transport', name: 'Logistics & Transport Companies', buyer: 'shippers and fleet managers', workflow: 'consignment tracking, driver status updates, and proof-of-delivery logs', market: 'pan-India freight corridors' },
  { slug: 'solar-and-clean-energy', name: 'Solar & Clean-Energy Firms', buyer: 'homeowners and factory managers', workflow: 'rooftop kW estimators, site-survey pipelines, and subsidy milestone tracking', market: 'Rajasthan and across India' },
  { slug: 'construction-and-builders', name: 'Construction & Turnkey Builders', buyer: 'property owners and project managers', workflow: 'daily site progress logs, material indents, and contractor billing', market: 'growing Indian urban hubs' },
  { slug: 'interior-design-studios', name: 'Interior Design Studios', buyer: 'residential and commercial clients', workflow: 'curated project galleries, design briefs, and consultation booking', market: 'Jaipur and metro markets' },
  { slug: 'event-and-wedding-planners', name: 'Event & Wedding Planners', buyer: 'destination wedding families and corporate hosts', workflow: 'date availability checks, vendor checklists, and custom budget inquiries', market: 'Jaipur, Rajasthan, and India' },
  { slug: 'salons-and-wellness-studios', name: 'Salons & Wellness Studios', buyer: 'local walk-in and repeat clients', workflow: 'service menus, stylist slot booking, and automated appointment reminders', market: 'local city neighborhoods' },
  { slug: 'gyms-and-fitness-studios', name: 'Gyms & Fitness Studios', buyer: 'local fitness members', workflow: 'plan renewals, batch capacity limits, and automated expiry nudges', market: 'urban Indian communities' },
  { slug: 'automobile-dealerships', name: 'Automobile Dealerships & Workshops', buyer: 'car buyers and vehicle owners', workflow: 'test-drive scheduling, periodic service slots, and maintenance reminders', market: 'city and regional markets' },
  { slug: 'ca-and-accounting-firms', name: 'CA & Accounting Firms', buyer: 'SME founders and corporate clients', workflow: 'monthly GST document uploads, compliance deadlines, and client portals', market: 'India and NRI clients' },
  { slug: 'law-firms-and-consultants', name: 'Law Firms & Legal Consultants', buyer: 'corporate and individual clients', workflow: 'practice-area clarity, confidential inquiry intake, and case-date tracking', market: 'regional and national markets' },
  { slug: 'travel-and-tour-agencies', name: 'Travel & Tour Agencies', buyer: 'domestic and international tourists', workflow: 'itinerary pages, group quote forms, and WhatsApp trip customization', market: 'Jaipur, Rajasthan, and global travelers' },
  { slug: 'ecommerce-and-d2c-brands', name: 'E-Commerce & D2C Brands', buyer: 'mobile online shoppers', workflow: 'fast storefronts, UPI checkout, inventory sync, and WhatsApp dispatch alerts', market: 'India and global D2C markets' },
  { slug: 'saas-and-tech-startups', name: 'SaaS & Tech Startups', buyer: 'B2B founders and product teams', workflow: 'MVP scoping, multi-tenant dashboards, subscription billing, and organic SEO', market: 'India and international B2B markets' },
  { slug: 'ngos-and-foundations', name: 'NGOs & Social Foundations', buyer: 'donors, volunteers, and CSR partners', workflow: 'impact storytelling, transparent UPI donations, and automated receipts', market: 'India and global supporters' },
]

const ANGLES = [
  { key: 'website-development-guide', title: (i) => `High-Converting Website Development Guide for ${i.name}`, cat: 'Web Development', tags: ['Website Development', 'Conversion Optimization'], focus: 'fast mobile-first architecture, above-the-fold clarity, and structured inquiry flows' },
  { key: 'custom-crm-blueprint', title: (i) => `Custom CRM & Lead Pipeline Blueprint for ${i.name}`, cat: 'Software Development', tags: ['CRM Solutions', 'Custom Software'], focus: 'centralized lead tracking, clear pipeline stages, and zero forgotten follow-ups' },
  { key: 'whatsapp-business-api-automation', title: (i) => `WhatsApp Business API & Inquiry Automation for ${i.name}`, cat: 'AI & Automation', tags: ['WhatsApp API', 'Business Automation'], focus: 'instant inquiry acknowledgments, multi-agent inbox routing, and compliant notifications' },
  { key: 'local-seo-playbook', title: (i) => `Local SEO & Google Maps Ranking Playbook for ${i.name}`, cat: 'Local Business', tags: ['Local SEO', 'Google Business Profile'], focus: 'complete Google Business Profiles, NAP consistency, and high-intent city service pages' },
  { key: 'admin-dashboard-design', title: (i) => `Designing a Custom Admin Dashboard for ${i.name}`, cat: 'Software Development', tags: ['Admin Dashboards', 'UI/UX Design'], focus: 'real-time KPI cards, searchable tables, and role-based team views' },
  { key: 'online-booking-and-inquiry-flow', title: (i) => `Streamlining Online Booking & Inquiries for ${i.name}`, cat: 'Web Development', tags: ['Booking System', 'UX'], focus: '30-second mobile booking forms, clear availability, and automated confirmations' },
  { key: 'mobile-ux-and-speed-optimization', title: (i) => `Mobile UX & Core Web Vitals Optimization for ${i.name}`, cat: 'Web Development', tags: ['Core Web Vitals', 'Mobile Design'], focus: 'fast LCP loading, WebP/SVG assets, thumb-friendly buttons, and zero layout shift' },
  { key: 'instagram-organic-growth-strategy', title: (i) => `Organic Instagram Content Strategy for ${i.name} (Without Video Burnout)`, cat: 'Digital Marketing', tags: ['Instagram Marketing', 'Content Strategy'], focus: 'educational carousels, crisp single-image visuals, daily Stories, and DM keywords' },
  { key: 'workflow-and-billing-automation', title: (i) => `Workflow, Quote & GST Billing Automation for ${i.name}`, cat: 'AI & Automation', tags: ['Business Automation', 'GST Billing'], focus: 'one-click branded PDF quotes, automated payment reminders, and clean accounting exports' },
  { key: 'client-self-service-portal', title: (i) => `How a Self-Service Client Portal Helps ${i.name} Cut Support Calls`, cat: 'Software Development', tags: ['Client Portal', 'Web Applications'], focus: 'secure customer logins, live status updates, and instant document downloads' },
  { key: 'technical-seo-and-schema-markup', title: (i) => `Technical SEO & JSON-LD Schema Checklist for ${i.name}`, cat: 'Web Development', tags: ['Technical SEO', 'Schema Markup'], focus: 'static HTTP 200 HTML pre-rendering, canonical tags, XML sitemaps, and structured schema' },
  { key: 'api-integrations-and-tool-sync', title: (i) => `Connecting Forms, Payments & Accounting via APIs for ${i.name}`, cat: 'AI & Automation', tags: ['API Integrations', 'Webhooks'], focus: 'eliminating manual copy-pasting through secure real-time webhooks and API bridges' },
  { key: 'landing-page-conversion-checklist', title: (i) => `High-Converting Landing Page Checklist for ${i.name}`, cat: 'Digital Marketing', tags: ['Landing Pages', 'Lead Generation'], focus: 'sharp value headlines, trust signals, concise FAQs, and frictionless contact CTAs' },
  { key: 'replacing-excel-with-web-database', title: (i) => `Replacing Spreadsheets With a Secure Web Database for ${i.name}`, cat: 'Software Development', tags: ['Database Management', 'Custom Software'], focus: 'eliminating duplicate files, broken formulas, and version conflicts with relational databases' },
  { key: 'aeo-and-ai-search-visibility', title: (i) => `Answer Engine Optimization (AEO): Getting ${i.name} Cited in AI Search`, cat: 'Digital Marketing', tags: ['AEO', 'SEO'], focus: 'direct question-based headings, structured FAQPage schema, and authoritative guides' },
  { key: 'social-media-lead-generation-funnel', title: (i) => `Turning Social Media Visitors Into Qualified Leads for ${i.name}`, cat: 'Digital Marketing', tags: ['Lead Generation', 'Social Media Marketing'], focus: 'connecting bio links, DM keyword triggers, and fast service landing pages' },
  { key: 'custom-software-vs-off-the-shelf', title: (i) => `Off-the-Shelf vs. Custom Software: A Buyer’s Guide for ${i.name}`, cat: 'Business Tips', tags: ['Custom Software', 'Business Strategy'], focus: 'evaluating per-seat SaaS costs versus tailored ownership and hybrid API architectures' },
  { key: 'website-redesign-without-losing-seo', title: (i) => `Website Redesign Without Losing Google Rankings for ${i.name}`, cat: 'Web Development', tags: ['Website Redesign', 'Technical SEO'], focus: 'URL auditing, 301 redirect mapping, preserved winning copy, and Search Console checks' },
  { key: 'role-based-security-and-backups', title: (i) => `Role-Based Access, SSL & Automated Backups for ${i.name}`, cat: 'Software Development', tags: ['Security', 'Database Management'], focus: 'RBAC staff permissions, HTTPS enforcement, and encrypted daily cloud snapshots' },
  { key: 'google-reviews-and-local-trust', title: (i) => `Building Genuine Google Reviews & Online Trust for ${i.name}`, cat: 'Local Business', tags: ['Google Business Profile', 'Local SEO'], focus: 'ethical post-delivery review links, thoughtful owner replies, and consistent branding' },
  { key: 'payment-gateway-and-upi-checkout', title: (i) => `UPI & Payment Gateway Integration Best Practices for ${i.name}`, cat: 'Web Development', tags: ['Payment Gateway', 'E-Commerce'], focus: 'smooth mobile UPI flows, server-side webhook verification, and instant digital receipts' },
  { key: 'progressive-web-app-mobile-experience', title: (i) => `Why a Progressive Web App (PWA) Works Well for ${i.name}`, cat: 'Web Development', tags: ['PWA', 'Mobile Design'], focus: 'installable home-screen speed, single codebase upkeep, and zero app-store friction' },
  { key: 'ai-chat-lead-qualification', title: (i) => `Using Grounded AI Chat Assistants to Qualify Leads for ${i.name}`, cat: 'AI & Automation', tags: ['AI Chatbots', 'Lead Generation'], focus: '24/7 accurate FAQ answers grounded in real service docs with instant human handoff' },
  { key: 'multi-branch-operations-dashboard', title: (i) => `Managing Multi-Branch Operations in One Cloud Dashboard for ${i.name}`, cat: 'Software Development', tags: ['ERP Solutions', 'Admin Dashboards'], focus: 'branch-scoped staff logins combined with live founder-level rollup reporting' },
  { key: 'content-marketing-and-blog-clusters', title: (i) => `SEO Content Marketing & Topic Clusters for ${i.name}`, cat: 'Digital Marketing', tags: ['Content Strategy', 'SEO'], focus: 'answering real pre-purchase buyer questions and cross-linking cleanly to service pages' },
  { key: 'b2b-email-and-whatsapp-followups', title: (i) => `Practical Follow-Up Systems (Email & WhatsApp) for ${i.name}`, cat: 'Digital Marketing', tags: ['Email Marketing', 'Sales Process'], focus: 'timely, helpful check-ins that nurture warm inquiries without spamming prospects' },
  { key: 'inventory-and-order-tracking-portal', title: (i) => `Inventory, Stock & Order Tracking Software for ${i.name}`, cat: 'Software Development', tags: ['Inventory Management', 'Business Automation'], focus: 'automated low-stock thresholds, clear dispatch stages, and real-time reporting' },
  { key: 'analytics-and-search-console-kpis', title: (i) => `Monthly Google Search Console & Lead KPIs for ${i.name}`, cat: 'Digital Marketing', tags: ['Google Search Console', 'Analytics'], focus: 'tracking search queries, landing-page conversions, WhatsApp clicks, and lead ROI' },
  { key: 'scoping-your-first-software-project', title: (i) => `How ${i.name} Can Scope a Software or Website Project Clearly`, cat: 'Business Tips', tags: ['Project Planning', 'Business Tips'], focus: '1-page requirements briefs, phased milestones, weekly staging demos, and code ownership' },
  { key: 'digital-catalog-and-portfolio-showcase', title: (i) => `Interactive Digital Catalogs & Live Showcases for ${i.name}`, cat: 'Web Development', tags: ['Portfolio', 'UI/UX Design'], focus: 'fast filterable web catalogs replacing bulky PDFs and static outdated brochures' },
  { key: 'jaipur-and-pan-india-digital-growth', title: (i) => `Scaling ${i.name} From Local Visibility to Pan-India Digital Reach`, cat: 'Local Business', tags: ['Jaipur', 'Business Growth'], focus: 'combining strong local credibility with national SEO, fast UX, and scalable operations' },
  { key: 'quarterly-digital-audit-and-roadmap', title: (i) => `Quarterly Website, Software & Marketing Audit for ${i.name}`, cat: 'Business Tips', tags: ['Digital Strategy', 'Website Optimization'], focus: '30-minute quarterly checkups covering forms, speed, SEO health, and automation priorities' },
]

function estimateReadTime(sections) {
  const words = sections.reduce((sum, s) => sum + s.paragraphs.join(' ').split(/\s+/).length, 0)
  const mins = Math.max(5, Math.round(words / 180))
  return `${mins} min read`
}

// Enrich the 168 hand-authored articles with takeaways, checklists, pitfalls, KPIs, and full FAQs
const enrichedAuthoredPosts = authoredPosts.map((post) => {
  const pb = CATEGORY_PLAYBOOK[post.category] || CATEGORY_PLAYBOOK['Web Development']
  const sections = [...post.sections]

  if (sections.length < 6) {
    sections.push(
      {
        heading: 'Common pitfalls to avoid during execution',
        paragraphs: [
          `When teams put ${post.tags[0] || post.category} into practice, small oversights often cause unnecessary rework. Four recurring mistakes are worth catching early: ${pb.pitfalls[0]} ${pb.pitfalls[1]}`,
          `Equally important: ${pb.pitfalls[2]} ${pb.pitfalls[3]} Addressing these four points during planning keeps timelines realistic and protects long-term ROI.`,
        ],
      },
      {
        heading: 'Measuring real impact after launch',
        paragraphs: [
          `Treat launch day as the starting point of an ongoing feedback loop rather than the finish line. Track concrete operational and commercial signals—specifically ${pb.kpis}.`,
          `Reviewing these indicators once a month makes it easy to spot which pages, workflows, or campaigns deserve deeper investment next quarter without relying on guesswork.`,
        ],
      },
    )
  }

  const baseFaqs = post.faqs && post.faqs.length > 0 ? [...post.faqs] : []
  if (baseFaqs.length < 3) {
    baseFaqs.push(
      {
        q: `How should a growing business start implementing ${post.tags[0] || post.category}?`,
        a: `Begin with a focused 1-page scope targeting your single biggest bottleneck, launch a small first version, and refine based on real user and conversion metrics.`,
      },
      {
        q: `Can blinkbuild.studio handle both the technical build and ongoing SEO or marketing?`,
        a: `Yes. blinkbuild.studio does custom software, website development and digital marketing for businesses in Jaipur, across India and internationally.`,
      },
    )
  }

  const keyTakeaways = [
    post.excerpt,
    `Prioritize ${pb.deliverables.split(',')[0]} and mobile usability from Day 1.`,
    `Avoid common execution traps by validating scope on weekly staging reviews before full rollout.`,
    `Track concrete outcomes (${pb.kpis.split(',')[0]} and qualified inquiries) every month.`,
  ]

  return {
    ...post,
    author: 'blinkbuild.studio',
    readTime: estimateReadTime(sections),
    sections,
    keyTakeaways,
    checklist: pb.checklist,
    faqs: baseFaqs,
  }
})

// Generate 832 deep, 7-section industry-tailored articles (26 x 32 = 832)
const generatedPosts = []
const baseDate = new Date('2026-12-14T00:00:00Z')
let idxCounter = 0

for (let aIdx = 0; aIdx < ANGLES.length; aIdx++) {
  const angle = ANGLES[aIdx]
  const pb = CATEGORY_PLAYBOOK[angle.cat] || CATEGORY_PLAYBOOK['Web Development']

  for (let iIdx = 0; iIdx < INDUSTRIES.length; iIdx++) {
    const ind = INDUSTRIES[iIdx]
    const slug = `${ind.slug}-${angle.key}`
    const title = angle.title(ind)
    const d = new Date(baseDate.getTime() - (idxCounter % 365) * 86400000)
    const isoDate = d.toISOString().slice(0, 10)

    const excerpt = `A comprehensive guide for ${ind.name} in ${ind.market}: how ${angle.focus} transform ${ind.workflow} and win more ${ind.buyer}.`
    const metaDescription = `Complete ${angle.cat.toLowerCase()} playbook for ${ind.name}: ${angle.focus} tailored to ${ind.workflow}, pitfalls to avoid, KPIs, and FAQs.`

    const nextAngle = ANGLES[(aIdx + 1) % ANGLES.length]
    const prevInd = INDUSTRIES[(iIdx + 1) % INDUSTRIES.length]

    const sections = [
      {
        paragraphs: [
          `Decision-makers running ${ind.name} in ${ind.market} are operating in a far more digital-first environment than even three years ago. Today, ${ind.buyer} compare options silently on their smartphones, check Google search visibility and reviews, and expect fast, structured communication before ever calling or visiting in person.`,
          `When essential workflows like ${ind.workflow} still depend on scattered WhatsApp threads, outdated pages, or manual spreadsheets, warm opportunities slip away quietly. Focusing deliberately on ${angle.focus} gives ${ind.name} a durable competitive advantage without enterprise bloat.`,
        ],
      },
      {
        heading: `1. The Hidden Cost of Manual Friction for ${ind.name}`,
        paragraphs: [
          `Rarely does a single dramatic breakdown hurt growth—it is the daily accumulation of small delays. Prospects wait hours for a reply, staff re-type the same details into multiple tools, and founders cannot see an accurate snapshot of ${ind.workflow} without waiting for a manual end-of-week report.`,
          `Meanwhile, ${ind.buyer} who encounter slow mobile pages or unclear next steps simply tap back and contact the next provider on Google. Tightening ${angle.tags[0]} directly protects both your team’s calendar and your inbound pipeline.`,
        ],
      },
      {
        heading: `2. What a Modern ${angle.tags[0]} Setup Actually Includes`,
        paragraphs: [
          `Generic templates rarely reflect how ${ind.name} actually deliver value. A purpose-built setup combines ${angle.focus} with strong technical fundamentals: ${pb.deliverables}.`,
          `Rather than forcing your team to bend around rigid tools, every screen, form, and notification is organized around ${ind.workflow} so adoption feels natural from Week 1.`,
        ],
      },
      {
        heading: `3. A Practical 4-Week Rollout Roadmap`,
        paragraphs: [
          `Week 1 — Discovery & Scope: Audit your current ${ind.workflow}, list the top two bottlenecks affecting ${ind.buyer}, and lock a lean 1-page Phase 1 scope with clear ownership.`,
          `Week 2 — UI/UX & Architecture: Approve clean mobile-first wireframes, content hierarchy, database or SEO structure, and exact integration touchpoints before production build starts.`,
          `Week 3 — Build & Integrations: Engineer the core pages, dashboards, or automation webhooks cleanly, connecting website forms, WhatsApp notifications, and tracking in a live staging environment.`,
          `Week 4 — QA, Launch & Handover: Test every flow end-to-end on real Android and iOS devices, verify SSL, backups, and XML sitemaps, train your team briefly, and deploy smoothly.`,
        ],
      },
      {
        heading: `4. Common Pitfalls ${ind.name} Should Avoid`,
        paragraphs: [
          `Even well-funded initiatives stumble when teams fall into predictable traps. Watch closely for these four issues: ${pb.pitfalls[0]} ${pb.pitfalls[1]}`,
          `In addition, ${pb.pitfalls[2]} ${pb.pitfalls[3]} Avoiding these mistakes upfront saves months of rework and keeps your investment compounding cleanly.`,
        ],
      },
      {
        heading: `5. Key Metrics to Track After Launch`,
        paragraphs: [
          `Objective measurement keeps digital investments grounded in real business outcomes. Once live, review ${pb.kpis} on a calm monthly cadence.`,
          `Use those real numbers—not guesswork—to decide which pages to expand, which manual step to automate next, and where your highest-value ${ind.buyer} are coming from.`,
        ],
      },
      {
        heading: `6. How blinkbuild.studio Can Help ${ind.name}`,
        paragraphs: [
          `blinkbuild.studio is a freelance software development and digital marketing business based in Jaipur, Rajasthan, working with businesses across India and internationally.`,
          `Whether your ${ind.name.toLowerCase()} team needs a fast pre-rendered website, a custom CRM or admin dashboard, WhatsApp and API automation, or structured Local SEO and Instagram growth, you can start by writing a short brief in the project planner on this site.`,
        ],
      },
    ]

    const keyTakeaways = [
      `${ind.buyer.charAt(0).toUpperCase() + ind.buyer.slice(1)} evaluate ${ind.name} on mobile first—clarity, speed, and fast response win trust immediately.`,
      `Prioritize ${angle.focus} tailored directly around ${ind.workflow}.`,
      `Roll out in a clean 4-week Phase 1 milestone instead of delaying launch for secondary wish-list features.`,
      `Review monthly KPIs (${pb.kpis.split(',')[0]} and qualified inquiries) to guide Phase 2 calmly.`,
    ]

    generatedPosts.push({
      slug,
      title,
      excerpt,
      metaDescription,
      date: isoDate,
      author: 'blinkbuild.studio',
      category: angle.cat,
      tags: [...angle.tags, ind.name.split(' ')[0]],
      readTime: estimateReadTime(sections),
      keyTakeaways,
      checklist: pb.checklist,
      sections,
      faqs: [
        {
          q: `How quickly can ${ind.name} implement ${angle.tags[0].toLowerCase()} improvements?`,
          a: `It depends on the scope. Splitting the work into small milestones lets your team see improvements early without disrupting daily ${ind.workflow}. A realistic schedule comes after the first conversation.`,
        },
        {
          q: `Do ${ind.name} need an enterprise budget to get started?`,
          a: `No. Starting with a lean Phase 1 focused on ${angle.focus} keeps costs predictable while solving the highest-impact bottleneck for ${ind.buyer} first.`,
        },
        {
          q: `Will our team own the website, code, domain, and customer data?`,
          a: `Ask for this in writing before any project starts, with whoever you hire. Your domain, code repository, hosting, Google Search Console and database should all sit in accounts your business controls.`,
        },
        {
          q: `Can this integrate with WhatsApp and the tools our ${ind.name.toLowerCase()} team already uses?`,
          a: `Yes. Clean API and webhook integrations connect website forms, WhatsApp notifications, payment gateways, and accounting exports smoothly into one unified workflow.`,
        },
      ],
      related: [
        `${ind.slug}-${nextAngle.key}`,
        `${prevInd.slug}-${angle.key}`,
      ],
    })
    idxCounter++
  }
}

const allPosts = [...enrichedAuthoredPosts, ...generatedPosts]
const seen = new Set()
for (const p of allPosts) {
  if (seen.has(p.slug)) throw new Error(`Duplicate slug: ${p.slug}`)
  seen.add(p.slug)
}

const sortedIndex = [...allPosts]
  .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug))
  .map((p) => ({
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt,
    date: p.date,
    category: p.category,
    tags: p.tags,
    readTime: p.readTime,
  }))

writeFileSync(`${dataDir}/blog-index.json`, JSON.stringify(sortedIndex), 'utf-8')

for (const post of allPosts) {
  const relatedMeta = post.related
    .map((rSlug) => {
      const target = allPosts.find((x) => x.slug === rSlug)
      return target ? { slug: target.slug, title: target.title, excerpt: target.excerpt } : null
    })
    .filter(Boolean)

  writeFileSync(
    `${postsDir}/${post.slug}.json`,
    JSON.stringify({ ...post, relatedPosts: relatedMeta }),
    'utf-8',
  )
}

// ── Cover SVG Generator for all 1,000 posts ──
function esc(s = '') {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

// The blog itself builds its pictures from the 3D objects (src/components/BlogCover.tsx).
// These files keep the older image addresses working, in the same light brand style.
const GROUNDS = {
  'Web Development': ['#eaeffc', '#124bd6'],
  'Software Development': ['#e2effd', '#124bd6'],
  'Digital Marketing': ['#ece4fb', '#5d14b8'],
  'Local Business': ['#dfe6fd', '#124bd6'],
  'AI & Automation': ['#ece4fb', '#5d14b8'],
  'Business Tips': ['#eaeffc', '#5d14b8'],
}
const PIXELS = [[905, 250, 120, '#2b97f3'], [1040, 170, 74, '#124bd6'], [1000, 390, 58, '#5d14b8'], [840, 170, 46, '#124bd6'], [1080, 300, 34, '#2b97f3'], [860, 410, 28, '#c9cffb']]

function wrapTitle(title, maxChars = 22) {
  const words = title.split(/\s+/)
  const lines = []
  let cur = ''
  for (const w of words) {
    if ((cur + ' ' + w).trim().length <= maxChars) {
      cur = (cur + ' ' + w).trim()
    } else {
      if (cur) lines.push(cur)
      cur = w
    }
    if (lines.length === 3) break
  }
  if (cur && lines.length < 3) lines.push(cur)
  if (lines.length === 3 && words.join(' ').length > lines.join(' ').length) {
    lines[2] = lines[2].replace(/[.,:;!?-]*$/, '') + '…'
  }
  return lines
}

const FONT = 'font-family="Red Hat Display,system-ui,-apple-system,sans-serif"'
for (const post of allPosts) {
  const [ground, ink] = GROUNDS[post.category] ?? GROUNDS['Web Development']
  const shift = [...post.slug].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7)
  const pixels = PIXELS.map(([x, y, size, color], i) => `<rect x="${x + ((shift >>> i) % 5) * 9 - 18}" y="${y + ((shift >>> (i + 3)) % 5) * 9 - 18}" width="${size}" height="${size}" rx="${size * 0.16}" fill="${color}"/>`).join('')
  const title = wrapTitle(post.title, 24).map((line, i) => `<text x="72" y="${236 + i * 66}" fill="#0b1240" ${FONT} font-size="54" font-weight="800" letter-spacing="-1.5">${esc(line)}</text>`).join('')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630" role="img" aria-label="${esc(post.title)}"><rect width="1200" height="630" fill="${ground}"/>${pixels}<text x="72" y="132" fill="${ink}" ${FONT} font-size="26" font-weight="700">${esc(post.category)}</text>${title}<text x="72" y="556" fill="#0b1240" ${FONT} font-size="26" font-weight="800">blinkbuild<tspan fill="#124bd6">.studio</tspan></text></svg>`
  writeFileSync(`${imgDir}/${post.slug}.svg`, svg, 'utf-8')
}

const sampleWords = allPosts[500].sections.reduce((sum, s) => sum + s.paragraphs.join(' ').split(/\s+/).length, 0)
console.log(`Generated ${allPosts.length} enriched blog posts (~${sampleWords} words/article + takeaways + checklist + 4 FAQs) and ${allPosts.length} cover SVGs!`)
