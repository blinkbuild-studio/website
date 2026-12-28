// Central site configuration — the single source of truth for contact details.
// Every component (header, footer, contact page, WhatsApp button, JSON-LD) reads from here.
export const site = {
  name: 'blinkbuild.studio',
  tagline: 'Digital Innovation | Software | Growth',
  description:
    'blinkbuild.studio is a freelance software developer and digital marketer based in Jaipur, Rajasthan, helping businesses across India and internationally build custom software, modern websites and stronger online visibility.',
  url: 'https://blinkbuild-studio.github.io/website',
  whatsappNumber: '916367845520',
  whatsappDefaultMessage:
    'Hello blinkbuild.studio, I visited your website and would like to discuss your software development or digital marketing requirements.',
  email: 'bigcreater65@gmail.com',
  phone: '+91 6367845520',
  phoneHref: 'tel:+916367845520',
  instagram: 'https://www.instagram.com/blinkbuild.studio/',
  instagramHandle: '@blinkbuild.studio',
  social: {
    instagram: 'https://www.instagram.com/blinkbuild.studio/',
  },
  location: {
    city: 'Jaipur',
    state: 'Rajasthan',
    country: 'India',
  },
} as const

export function whatsappHref(message?: string) {
  return `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(message || site.whatsappDefaultMessage)}`
}

export const nav = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about/' },
  { label: 'Services', href: '/services/' },
  { label: 'Portfolio', href: '/portfolio/' },
  { label: 'Blog', href: '/blog/' },
  { label: 'Contact', href: '/contact/' },
]

export const footerLinks = {
  explore: [
    { label: 'About Me', href: '/about/' },
    { label: 'Services', href: '/services/' },
    { label: 'Portfolio', href: '/portfolio/' },
    { label: 'Blog', href: '/blog/' },
    { label: 'Contact Us', href: '/contact/' },
  ],
  legal: [
    { label: 'Privacy Policy', href: '/privacy-policy/' },
    { label: 'Terms and Conditions', href: '/terms-and-conditions/' },
  ],
}
