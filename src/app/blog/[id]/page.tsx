import fs from 'node:fs/promises'
import path from 'node:path'
import type { Metadata } from 'next'
import blogIndex from '@/../public/blogs/index.json'
import siteContent from '@/config/site-content.json'
import { BLOG_SLUG_PATTERN } from '@/lib/blog-slug'
import { renderMarkdown } from '@/lib/markdown-renderer'
import type { BlogConfig, BlogIndexItem } from '../types'
import { BlogArticleClient, type InitialBlogPayload } from './blog-article-client'

async function readLocalArticle(slug: string): Promise<InitialBlogPayload | null> {
	if (!BLOG_SLUG_PATTERN.test(slug)) return null
	const dir = path.join(process.cwd(), 'public', 'blogs', slug)
	try {
		const [rawConfig, markdown] = await Promise.all([fs.readFile(path.join(dir, 'config.json'), 'utf8'), fs.readFile(path.join(dir, 'index.md'), 'utf8')])
		const config = JSON.parse(rawConfig) as BlogConfig
		if (config.hidden) return null
		const rendered = await renderMarkdown(markdown)
		return {
			config,
			markdown,
			cover: config.cover,
			rendered
		}
	} catch {
		return null
	}
}

export function generateStaticParams() {
	return (blogIndex as BlogIndexItem[])
		.filter(item => !item.hidden && BLOG_SLUG_PATTERN.test(item.slug))
		.map(item => ({ id: item.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
	const { id } = await params
	const article = await readLocalArticle(id)
	if (!article) {
		return { title: `文章 · ${siteContent.meta.username}` }
	}
	return {
		title: `${article.config.title} · ${siteContent.meta.username}`,
		description: article.config.summary || siteContent.meta.description
	}
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
	const { id } = await params
	const initialBlog = await readLocalArticle(id)
	return <BlogArticleClient slug={id} initialBlog={initialBlog} />
}
