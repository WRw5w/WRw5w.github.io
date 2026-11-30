'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import dayjs from 'dayjs'
import { motion } from 'motion/react'
import { BlogPreview } from '@/components/blog-preview'
import { loadBlog, type BlogConfig } from '@/lib/load-blog'
import type { PreRenderedMarkdown } from '@/hooks/use-markdown-render'
import { PageActions } from '@/components/page-actions'

export type InitialBlogPayload = {
	config: BlogConfig
	markdown: string
	cover?: string
	rendered: PreRenderedMarkdown
}

export function BlogArticleClient({ slug, initialBlog }: { slug: string; initialBlog: InitialBlogPayload | null }) {
	const router = useRouter()
	const [blog, setBlog] = useState<{ config: BlogConfig; markdown: string; cover?: string; rendered?: PreRenderedMarkdown } | null>(initialBlog)
	const [error, setError] = useState<string | null>(null)
	const [loading, setLoading] = useState<boolean>(!initialBlog)

	useEffect(() => {
		if (initialBlog) return
		let cancelled = false
		async function run() {
			if (!slug) return
			try {
				setLoading(true)
				const blogData = await loadBlog(slug)
				if (!cancelled) {
					setBlog(blogData)
					setError(null)
				}
			} catch (e: unknown) {
				if (!cancelled) setError(e instanceof Error ? e.message : '加载失败')
			} finally {
				if (!cancelled) setLoading(false)
			}
		}
		void run()
		return () => {
			cancelled = true
		}
	}, [initialBlog, slug])

	const title = useMemo(() => (blog?.config.title ? blog.config.title : slug), [blog?.config.title, slug])
	const date = useMemo(() => dayjs(blog?.config.date).format('YYYY年 M月 D日'), [blog?.config.date])
	const tags = blog?.config.tags || []

	const handleEdit = () => {
		router.push(`/write/${slug}`)
	}

	if (!slug) {
		return <div className='text-secondary flex h-full items-center justify-center text-sm'>无效的链接</div>
	}

	if (loading) {
		return <div className='text-secondary flex h-full items-center justify-center text-sm'>加载中...</div>
	}

	if (error) {
		return <div className='flex h-full items-center justify-center text-sm text-red-500'>{error}</div>
	}

	if (!blog) {
		return <div className='text-secondary flex h-full items-center justify-center text-sm'>文章不存在</div>
	}

	const resolvedCover = blog.cover
		? blog.cover.startsWith('http') || typeof window === 'undefined'
			? blog.cover
			: `${window.location.origin}${blog.cover}`
		: undefined

	return (
		<>
			<BlogPreview
				markdown={blog.markdown}
				title={title}
				tags={tags}
				date={date}
				createdAt={blog.config.createdAt || blog.config.date}
				contentUpdatedAt={blog.config.contentUpdatedAt}
				source={blog.config.source}
				summary={blog.config.summary}
				cover={resolvedCover}
				slug={slug}
				initialRendered={blog.rendered}
			/>

			<PageActions>
				<motion.button
					initial={{ opacity: 0, scale: 0.6 }}
					animate={{ opacity: 1, scale: 1 }}
					whileHover={{ scale: 1.05 }}
					whileTap={{ scale: 0.95 }}
					onClick={handleEdit}
					className='button-light'>
					编辑
				</motion.button>
			</PageActions>
		</>
	)
}
