// Central project data configuration. Every live demo link, image path, and
// description lives here. The homepage preview, the full portfolio grid,
// and each project detail page all read from this single source.
export type ProjectCategory = 'Websites' | 'Web Applications' | 'SaaS & Software' | 'Industry Solutions'

export type Project = {
  slug: string
  name: string
  brand: string
  category: ProjectCategory
  industry: string
  shortDescription: string
  description: string
  technology: string[]
  liveUrl: string
  image: string
  mobileImage: string
  problem: string
  solution: string
  features: string[]
  // Tracks whether the live deployment has actually been verified responding:
  // the "View Live Demo" button only renders active when this is true.
  verified: boolean
}

export const projects: Project[] = [
  {
    slug: 'ecommerce-store',
    name: 'blinkbuild Store',
    brand: 'blinkbuild Store',
    category: 'Websites',
    industry: 'Retail & E-commerce',
    shortDescription: 'An online store where you can search, filter, fill a cart and go through checkout.',
    description:
      'blinkbuild Store is a concept e-commerce storefront built to demonstrate what a modern, conversion-focused online store can feel like: searchable and filterable products, a detailed product view with a working add-to-cart flow, a persistent wishlist, and a demo checkout that ends in an order confirmation screen.',
    technology: ['React', 'TypeScript', 'Tailwind CSS', 'Vite'],
    liveUrl: 'https://blinkbuild-studio.github.io/ecommerce-store/',
    image: 'images/projects/ecommerce-store.webp',
    mobileImage: 'images/projects/ecommerce-store-mobile.webp',
    problem: 'Many retail businesses need an online store that feels fast and premium, not a generic template that looks like every other storefront.',
    solution: 'A fully custom storefront with real cart state, wishlist, and category and search filtering, built to show what a bespoke e-commerce build can achieve beyond a stock theme.',
    features: [
      'Search and category filtering across the product catalog',
      'Product detail view with a multi-angle image gallery',
      'Persistent cart with quantity controls and live totals',
      'Wishlist saved across sessions',
      'Demo checkout flow ending in an order confirmation screen',
    ],
    verified: true,
  },
  {
    slug: 'restaurant-website',
    name: 'blinkbuild Restaurant',
    brand: 'blinkbuild Restaurant',
    category: 'Websites',
    industry: 'Restaurants & Hospitality',
    shortDescription: 'A restaurant site with a menu you can filter and a table booking form.',
    description:
      'blinkbuild Restaurant is a concept restaurant website built around the things that actually matter for a restaurant online: a menu people can browse by category, a gallery that sets the mood, and a reservation form with real validation, including rejecting past dates.',
    technology: ['React', 'TypeScript', 'Tailwind CSS', 'Vite'],
    liveUrl: 'https://blinkbuild-studio.github.io/restaurant-website/',
    image: 'images/projects/restaurant-website.webp',
    mobileImage: 'images/projects/restaurant-website-mobile.webp',
    problem: 'Restaurants often have a website that’s little more than a static menu PDF, with no real way for a visitor to take the next step.',
    solution: 'A warm, editorial-feeling site with a genuinely browsable menu and a reservation flow that validates input properly, so the experience feels trustworthy end to end.',
    features: [
      'Category-filterable menu with dish detail view',
      'Illustrative gallery section',
      'Reservation form with real validation (including future-date checks)',
      'Opening hours and contact information',
    ],
    verified: true,
  },
  {
    slug: 'real-estate-platform',
    name: 'blinkbuild Real Estate',
    brand: 'blinkbuild Real Estate',
    category: 'Web Applications',
    industry: 'Real Estate',
    shortDescription: 'An interactive 3D building where buyers can open any floor and walk through the flats.',
    description:
      'blinkbuild Real Estate is a concept 3D website for builders and developers. Buyers can turn the building, open any floor, check sample prices and availability, see flat plans with room sizes, and walk through the homes in the browser.',
    technology: ['JavaScript', 'Three.js', 'Vite'],
    liveUrl: 'https://blinkbuild-studio.github.io/real-estate-platform/',
    image: 'images/projects/real-estate-platform.webp',
    mobileImage: 'images/projects/real-estate-platform-mobile.webp',
    problem: 'Buyers struggle to picture a flat from a floor plan or a brochure, especially when the building is not ready yet.',
    solution: 'A 3D building that opens floor by floor, with flat plans, availability and a walk inside every home, so buyers understand the project before a site visit.',
    features: [
      'Interactive 3D building with day, evening and night light',
      'Floor-by-floor availability: available, booked and sold',
      'Flat plans with room sizes and sample prices',
      'Walk-through of the homes and the outside area',
      'Enquiry form that opens a ready-to-send email',
    ],
    verified: true,
  },
  {
    slug: 'crm-saas',
    name: 'blinkbuild CRM',
    brand: 'blinkbuild CRM',
    category: 'SaaS & Software',
    industry: 'Business Management',
    shortDescription: 'Track every lead from first call to closed deal, with a pipeline board and tasks.',
    description:
      'blinkbuild CRM is a concept CRM and business management dashboard, the kind of internal tool we build for businesses managing leads, contacts, and day-to-day operations. It includes a full dashboard with KPIs and a chart, add/edit/delete on leads and contacts, a kanban-style sales pipeline, task management, and an activity log, all persisted in the browser.',
    technology: ['React', 'TypeScript', 'Tailwind CSS', 'Vite'],
    liveUrl: 'https://blinkbuild-studio.github.io/crm-saas/',
    image: 'images/projects/crm-saas.webp',
    mobileImage: 'images/projects/crm-saas-mobile.webp',
    problem: 'Growing businesses often manage leads and tasks across spreadsheets and chat threads, losing visibility into what’s actually happening in their sales process.',
    solution: 'A single internal dashboard with leads, contacts, pipeline and tasks together, plus an activity log so nothing gets lost.',
    features: [
      'Dashboard with KPI cards and a leads-by-month chart',
      'Add, edit and delete leads and contacts',
      'Sales pipeline board: move deals from stage to stage',
      'Task management with due dates',
      'Activity log tracking every change',
    ],
    verified: true,
  },
  {
    slug: 'learning-platform',
    name: 'blinkbuild Learning',
    brand: 'blinkbuild Learning',
    category: 'Web Applications',
    industry: 'Education & Coaching',
    shortDescription: 'A course platform where students enrol and track progress lesson by lesson.',
    description:
      'blinkbuild Learning is a concept learning management platform: a browsable course catalog across design, development, business, and marketing, with a working enrollment flow and a lesson-by-lesson progress tracker saved to a personal "My Learning" dashboard.',
    technology: ['React', 'TypeScript', 'Tailwind CSS', 'Vite'],
    liveUrl: 'https://blinkbuild-studio.github.io/learning-platform/',
    image: 'images/projects/learning-platform.webp',
    mobileImage: 'images/projects/learning-platform-mobile.webp',
    problem: 'Education and coaching businesses need more than a static course list. Students expect to track their own progress and pick up where they left off.',
    solution: 'A catalog with real enrollment state and a lesson checklist per course, so progress is visible and persistent, backed by a dedicated student dashboard view.',
    features: [
      'Course catalog with category filtering and search',
      'Enrollment flow with persistent state',
      'Per-lesson progress tracking with a progress bar',
      '"My Learning" student dashboard',
      'Instructor profile section',
    ],
    verified: true,
  },
  {
    slug: 'healthcare-website',
    name: 'blinkbuild Clinic',
    brand: 'blinkbuild Clinic',
    category: 'Industry Solutions',
    industry: 'Healthcare & Clinics',
    shortDescription: 'A clinic site with doctor profiles and an appointment request form.',
    description:
      'blinkbuild Clinic is a concept clinic website showing how a healthcare provider can present services and doctors clearly, while giving visitors a straightforward, validated way to request an appointment, without collecting or storing any real medical information.',
    technology: ['React', 'TypeScript', 'Tailwind CSS', 'Vite'],
    liveUrl: 'https://blinkbuild-studio.github.io/healthcare-website/',
    image: 'images/projects/healthcare-website.webp',
    mobileImage: 'images/projects/healthcare-website-mobile.webp',
    problem: 'Clinics need a website that builds trust quickly, with clear services, doctor profiles and an easy way to request an appointment, without handling patient records online.',
    solution: 'A clean, reassuring clinic site with a services overview, doctor profiles, and a validated appointment request form that is explicit about being a demo and never collects real medical details.',
    features: [
      'Services overview with clear categorization',
      'Doctor profile section',
      'Validated appointment booking demo (future-date checks)',
      'General patient inquiry form',
      'Opening hours and contact information',
    ],
    verified: true,
  },
  {
    slug: 'inventory-order-portal',
    name: 'blinkbuild Inventory',
    brand: 'blinkbuild Inventory',
    category: 'SaaS & Software',
    industry: 'Wholesale, Retail & Logistics',
    shortDescription: 'Stock, orders and restocking in one place. New orders reduce stock by themselves.',
    description:
      'blinkbuild Inventory is an advanced multi-tab warehouse and order operations suite built for wholesale, retail, and e-commerce teams. It includes inventory valuation analytics by category, a full SKU directory with Add/Delete modals and bin tracking, one-click bulk PO restocking for low-stock items, a 3-stage Order Kanban (New → Packed → Dispatched) that auto-deducts stock on new orders, a live activity audit log, and CSV export, all saved in your browser.',
    technology: ['React', 'TypeScript', 'Tailwind CSS', 'Vite'],
    liveUrl: 'https://blinkbuild-studio.github.io/website/demos/inventory-order-portal/',
    image: 'images/projects/inventory-order-portal.webp',
    mobileImage: 'images/projects/inventory-order-portal-mobile.webp',
    problem: 'Wholesale and retail teams tracking stock on spreadsheets frequently oversell out-of-stock SKUs or lose track of which orders have been packed and dispatched.',
    solution: 'A multi-module custom ERP portal with real-time valuation KPIs, low-stock PO queues, auto-deducting sales orders, and an auditable activity log.',
    features: [
      '4-tab workspace: Overview Analytics, SKU Directory, Order Kanban, and Audit Log',
      'Add/Delete SKUs modal with bin locations, suppliers, and low-stock thresholds',
      'Create Sales Orders that validate and auto-deduct warehouse stock',
      'One-click Bulk Auto-Restock PO for all low-stock items',
      '3-column interactive Order Pipeline (New → Packed → Dispatched) + CSV export',
    ],
    verified: true,
  },
  {
    slug: 'medical-store',
    name: 'blinkbuild Medical Store',
    brand: 'blinkbuild Medical Store',
    category: 'Industry Solutions',
    industry: 'Pharmacy & Medical Retail',
    shortDescription: 'A walk-in 3D pharmacy with a prescription counter, pill box and delivery rules built in.',
    description:
      'blinkbuild Medical Store is a concept pharmacy site. Visitors walk into a round 3D shop, take items off the shelf and read the label. Prescription medicines stay behind the counter, where the site checks the prescription age and the delivery district before a basket can be filled. It also has a pill box that works out refill dates and exports a calendar file. Products and prices are samples and nothing is sold.',
    technology: ['React', 'TypeScript', 'Three.js', 'Vite'],
    liveUrl: 'https://blinkbuild-studio.github.io/medical-store/',
    image: 'images/projects/medical-store.webp',
    mobileImage: 'images/projects/medical-store-mobile.webp',
    problem: 'Online pharmacies tend to look like long product lists, and the prescription and delivery rules are easy to miss until checkout.',
    solution: 'A shop you walk through, with the prescription checks placed first and a plain rules page. The licence, pharmacist and grievance details are left as "To be added" for a real pharmacy to fill in.',
    features: [
      'Walk-in 3D shop with six shelves and a prescription counter',
      'Prescription age check and same-district delivery check',
      'Search that tolerates typos and warns about prescription-only medicines',
      'Pill box with refill dates and calendar export',
      'Larger-text mode and keyboard use',
    ],
    verified: true,
  },
  {
    slug: 'salon-booking-platform',
    name: 'blinkbuild Salon',
    brand: 'blinkbuild Salon',
    category: 'Industry Solutions',
    industry: 'Salons, Spas & Wellness',
    shortDescription: 'Salon booking where clients combine treatments, pick a specialist and choose a time.',
    description:
      'blinkbuild Salon is an advanced appointment booking platform for salons, spas, and wellness studios. Clients can choose a specialist, combine multiple treatments into a single session with automatic duration and price totals, apply live promo codes (WELCOME15 / GLOW500), select validated future dates and time slots, and view or cancel their saved bookings in a persistent "My Bookings" drawer.',
    technology: ['React', 'TypeScript', 'Tailwind CSS', 'Vite'],
    liveUrl: 'https://blinkbuild-studio.github.io/website/demos/salon-booking-platform/',
    image: 'images/projects/salon-booking-platform.webp',
    mobileImage: 'images/projects/salon-booking-platform-mobile.webp',
    problem: 'Salons and spas lose bookings when customers have to call during busy hours just to check service prices, combo durations, or open time slots.',
    solution: 'A seamless multi-service booking cart with specialist profiles, instant promo code discounts, and self-service appointment management.',
    features: [
      'Multi-service combo builder with live total duration and pricing',
      'Specialist profile selector',
      'Working promo code engine (WELCOME15 for 15% off, GLOW500 for ₹500 off)',
      'Future-date validation + interactive time-slot picker',
      'Persistent "My Bookings" manager with reference IDs and cancellation',
    ],
    verified: true,
  },
  {
    slug: 'invoice-billing-saas',
    name: 'blinkbuild Billing',
    brand: 'blinkbuild Billing',
    category: 'SaaS & Software',
    industry: 'Finance & B2B Billing',
    shortDescription: 'GST invoices with automatic tax split, a print-ready preview and a client ledger.',
    description:
      'blinkbuild Billing is a comprehensive B2B GST invoicing and billing web app for agencies, consultants, and Indian SMEs. It features a 3-tab workspace (Invoices Ledger, Live Invoice Builder & Print-Ready Preview, and Client Billing Summary), supports unlimited line items, automatic CGST+SGST vs IGST tax splits across all GST slabs (0%–28%), discounts, status cycling (Paid/Pending/Overdue), invoice duplication, printable PDF layout, and CSV ledger export.',
    technology: ['React', 'TypeScript', 'Tailwind CSS', 'Vite'],
    liveUrl: 'https://blinkbuild-studio.github.io/website/demos/invoice-billing-saas/',
    image: 'images/projects/invoice-billing-saas.webp',
    mobileImage: 'images/projects/invoice-billing-saas-mobile.webp',
    problem: 'Small businesses and agencies waste hours manually formatting Word/Excel invoices, calculating GST splits, and chasing overdue payments without clear receivables visibility.',
    solution: 'A full GST invoicing workspace with a real-time multi-item builder, automatic tax splits, printable tax invoices, and per-client billing analytics.',
    features: [
      'Multi-line-item GST Invoice Builder with live side-by-side Tax Invoice preview',
      'Automatic CGST+SGST vs IGST split across 0%, 5%, 12%, 18%, and 28% slabs + discounts',
      'Searchable ledger with Paid / Pending / Overdue status filters, duplicate & delete',
      'Client Billing & GST Summary view + print-ready PDF output & CSV export',
    ],
    verified: true,
  },
  {
    slug: 'hotel-resort-website',
    name: 'blinkbuild Hotel',
    brand: 'blinkbuild Hotel',
    category: 'Websites',
    industry: 'Boutique Hotels & Hospitality',
    shortDescription: 'A heritage hotel site where guests choose a suite, add experiences and book direct.',
    description:
      'blinkbuild Hotel is an advanced direct-booking website for boutique hotels and heritage resorts in Jaipur and Rajasthan. Guests can filter suites by amenities (Heritage View, Balcony, Private Pool, All Meals), add curated Jaipur experiences (airport chauffeur, rooftop candlelight dinner, Amer Fort private guide, couple spa), apply direct promo code ROYAL10, see exact check-in/check-out night counts and hotel GST slabs (12%/18%), and manage saved reservations with concierge notes.',
    technology: ['React', 'TypeScript', 'Tailwind CSS', 'Vite'],
    liveUrl: 'https://blinkbuild-studio.github.io/website/demos/hotel-resort-website/',
    image: 'images/projects/hotel-resort-website.webp',
    mobileImage: 'images/projects/hotel-resort-website-mobile.webp',
    problem: 'Boutique hotels depend on booking portals when their own websites lack a live stay calculator, upsell experiences, and easy direct booking.',
    solution: 'A commission-free direct-booking engine with amenity filtering, experience add-ons, dynamic GST calculation, and saved concierge reservations.',
    features: [
      'Suite showcase with interactive amenity filtering (Pool, Balcony, All Meals)',
      'Curated Jaipur experience add-ons dynamically added to stay total',
      'Check-in / Check-out date calculator, multi-room support, and 12%/18% hotel GST slabs',
      'Direct promo code engine (ROYAL10) + "My Stays" reservation manager with concierge requests',
    ],
    verified: true,
  },
]

export const projectCategories: ProjectCategory[] = ['Websites', 'Web Applications', 'SaaS & Software', 'Industry Solutions']

export const getProjectBySlug = (slug: string) => projects.find((p) => p.slug === slug)
