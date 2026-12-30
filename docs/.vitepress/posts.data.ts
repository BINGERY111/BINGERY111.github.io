import { createContentLoader } from 'vitepress'

export interface PostItem {
  title: string
  url: string
  date: string
  category: string
  tags: string[]
  summary: string
}

declare const data: PostItem[]
export { data }

export default createContentLoader('posts/*.md', {
  excerpt: false,
  transform(raw): PostItem[] {
    return raw
      .filter((page) => page.url !== '/posts/' && !page.url.endsWith('/posts/index'))
      .map(({ url, frontmatter }) => ({
        title: String(frontmatter.title || url),
        url,
        date: frontmatter.date ? String(frontmatter.date).slice(0, 10) : '',
        category: String(frontmatter.category || '笔记'),
        tags: Array.isArray(frontmatter.tags) ? frontmatter.tags.map(String) : [],
        summary: String(frontmatter.summary || frontmatter.description || ''),
      }))
      .sort((a, b) => b.date.localeCompare(a.date))
  },
})
