import { lazy, type ComponentType } from 'react'

type Loader = () => Promise<{ default: ComponentType }>

// One place for every page's code, so the first page can be fetched before the app starts.
const loaders = {
  Home: () => import('./Home'),
  About: () => import('./About'),
  ServicesHub: () => import('./ServicesHub'),
  ServiceDetail: () => import('./ServiceDetail'),
  Portfolio: () => import('./Portfolio'),
  ProjectDetail: () => import('./ProjectDetail'),
  Plan: () => import('./Plan'),
  Contact: () => import('./Contact'),
  Privacy: () => import('./Privacy'),
  Terms: () => import('./Terms'),
  JaipurLanding: () => import('./JaipurLanding'),
  BlogIndex: () => import('./BlogIndex'),
  BlogPost: () => import('./BlogPost'),
  NotFound: () => import('./NotFound'),
} satisfies Record<string, Loader>

const page = (name: keyof typeof loaders) => lazy(loaders[name])

/** Every route, in matching order. */
export const routes: { path: string; name: keyof typeof loaders; Page: ReturnType<typeof page> }[] = (
  [
    ['/', 'Home'],
    ['/about/', 'About'],
    ['/services/', 'ServicesHub'],
    ['/portfolio/', 'Portfolio'],
    ['/portfolio/:slug/', 'ProjectDetail'],
    ['/plan/', 'Plan'],
    ['/contact/', 'Contact'],
    ['/privacy-policy/', 'Privacy'],
    ['/terms-and-conditions/', 'Terms'],
    ['/website-development-company-jaipur/', 'JaipurLanding'],
    ['/blog/', 'BlogIndex'],
    ['/blog/:slug/', 'BlogPost'],
    ['/:slug/', 'ServiceDetail'],
    ['*', 'NotFound'],
  ] as const
).map(([path, name]) => ({ path, name, Page: page(name) }))

/** Fetches the code for one page. Errors are left to the page itself to show. */
export const preload = (name: keyof typeof loaders) => loaders[name]().then(() => undefined, () => undefined)
