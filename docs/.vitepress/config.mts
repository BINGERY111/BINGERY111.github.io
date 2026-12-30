import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitepress'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const postsDir = path.resolve(__dirname, '../posts')

interface PostMeta {
  title: string
  date: string
  category: string
  link: string
}

function scanPosts(): PostMeta[] {
  if (!fs.existsSync(postsDir)) return []
  const files = fs
    .readdirSync(postsDir)
    .filter((f) => f.endsWith('.md') && f !== 'index.md')

  const posts: PostMeta[] = files.map((file) => {
    const raw = fs.readFileSync(path.join(postsDir, file), 'utf-8')
    const fmMatch = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/)
    const fm = fmMatch ? fmMatch[1] : ''
    const pick = (key: string, fallback: string) => {
      const m = fm.match(new RegExp(`^${key}:\\s*(.+)$`, 'm'))
      return m ? m[1].trim().replace(/^["']|["']$/g, '') : fallback
    }
    return {
      title: pick('title', file.replace(/\.md$/, '')),
      date: pick('date', '1970-01-01'),
      category: pick('category', '未分类'),
      link: `/posts/${file.replace(/\.md$/, '')}`,
    }
  })

  return posts.sort((a, b) => b.date.localeCompare(a.date))
}

function buildSidebar() {
  const posts = scanPosts()
  const groups = new Map<string, { text: string; link: string }[]>()
  for (const p of posts) {
    if (!groups.has(p.category)) groups.set(p.category, [])
    groups.get(p.category)!.push({ text: p.title, link: p.link })
  }
  const sidebar: { text: string; collapsed?: boolean; items: { text: string; link: string }[] }[] = [
    {
      text: '笔记总览',
      items: [{ text: '全部文章索引', link: '/posts/' }],
    },
  ]
  for (const [cat, items] of groups.entries()) {
    sidebar.push({ text: cat, collapsed: false, items })
  }
  return sidebar
}

export default defineConfig({
  lang: 'zh-CN',
  title: "BINGERY111's Blog",
  description: '个人技术博客 — PCB 热设计、硬件工程、仿真实践与开发笔记',
  cleanUrls: true,
  lastUpdated: true,
  head: [
    ['meta', { name: 'theme-color', content: '#3b82f6' }],
  ],
  markdown: {
    math: true,
    lineNumbers: false,
  },
  themeConfig: {
    siteTitle: "BINGERY111's Blog",
    nav: [
      { text: '首页', link: '/' },
      { text: '全部笔记', link: '/posts/' },
      { text: '关于', link: '/about' },
    ],
    sidebar: {
      '/posts/': buildSidebar(),
    },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/BINGERY111' },
    ],
    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: '搜索笔记', buttonAriaLabel: '搜索笔记' },
          modal: {
            noResultsText: '没有找到相关内容',
            resetButtonTitle: '清除搜索条件',
            footer: { selectText: '选择', navigateText: '切换', closeText: '关闭' },
          },
        },
      },
    },
    outline: {
      level: [2, 3],
      label: '本页目录',
    },
    docFooter: {
      prev: '上一篇',
      next: '下一篇',
    },
    lastUpdated: {
      text: '最后更新于',
    },
    darkModeSwitchLabel: '外观',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',
    sidebarMenuLabel: '文章目录',
    returnToTopLabel: '回到顶部',
    footer: {
      message: '基于 VitePress 与 GitHub Pages 构建 · 记录真实工程实践',
      copyright: 'Copyright © 2026 BINGERY111',
    },
  },
})
