import { assetUrl } from '../utils/assetUrl'

export type BlogIndexItem = {
  slug: string
  title: string
  excerpt: string
  date: string
  category: string
  tags: string[]
  readTime: string
}

let cache: Promise<BlogIndexItem[]> | null = null

/** The list of all articles, fetched once and shared by the blog page and the site search. */
export function loadBlogIndex(): Promise<BlogIndexItem[]> {
  cache ??= fetch(assetUrl('data/blog-index.json'))
    .then((r) => {
      if (!r.ok) throw new Error('Could not load the article list')
      return r.json() as Promise<BlogIndexItem[]>
    })
    .catch((e) => {
      cache = null
      throw e
    })
  return cache
}

export const formatDate = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })
