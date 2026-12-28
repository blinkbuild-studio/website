// Central site configuration: the single source of truth for contact details.
// Every component (header, footer, contact page, JSON-LD) reads from here.
export const site = {
  name: 'blinkbuild.studio',
  tagline: 'Digital Innovation | Software | Growth',
  description:
    'blinkbuild.studio is a freelance software developer and digital marketer based in Jaipur, Rajasthan, helping businesses across India and internationally build custom software, modern websites and stronger online visibility.',
  url: 'https://blinkbuild-studio.github.io/website',
  email: 'bigcreater65@gmail.com',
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

export const nav = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about/' },
  { label: 'Services', href: '/services/' },
  { label: 'Demos', href: '/portfolio/' },
  { label: 'Blog', href: '/blog/' },
  { label: 'Contact', href: '/contact/' },
]

export const footerLinks = {
  explore: [
    { label: 'Plan your project', href: '/plan/' },
    { label: 'Services', href: '/services/' },
    { label: 'Demos', href: '/portfolio/' },
    { label: 'Blog', href: '/blog/' },
    { label: 'About', href: '/about/' },
    { label: 'Contact', href: '/contact/' },
    { label: 'Work with us in Jaipur', href: '/website-development-company-jaipur/' },
  ],
  legal: [
    { label: 'Privacy Policy', href: '/privacy-policy/' },
    { label: 'Terms and Conditions', href: '/terms-and-conditions/' },
  ],
}
