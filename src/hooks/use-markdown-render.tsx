import { useEffect, useRef, useState, type ReactElement } from 'react'
import { renderMarkdown, type TocItem } from '@/lib/markdown-renderer'
import { parseMarkdownHtml } from '@/lib/markdown-content'

export type PreRenderedMarkdown = { html: string; toc: TocItem[] }
type MarkdownRenderResult = { content: ReactElement | null; toc: TocItem[]; loading: boolean; error: string | null }

export function useMarkdownRender(markdown: string, initialRendered?: PreRenderedMarkdown): MarkdownRenderResult {
	const initialMarkdownRef = useRef(initialRendered ? markdown : null)
	const [result, setResult] = useState<MarkdownRenderResult>(() =>
		initialRendered
			? { content: parseMarkdownHtml(initialRendered.html), toc: initialRendered.toc, loading: false, error: null }
			: { content: null, toc: [], loading: true, error: null }
	)
	useEffect(() => {
		if (initialMarkdownRef.current !== null && initialMarkdownRef.current === markdown) {
			return
		}
		initialMarkdownRef.current = null
		let cancelled = false
		setResult(previous => ({ ...previous, loading: true, error: null }))
		renderMarkdown(markdown)
			.then(({ html, toc }) => {
				if (!cancelled) setResult({ content: parseMarkdownHtml(html), toc, loading: false, error: null })
			})
			.catch(() => {
				if (!cancelled) setResult({ content: <p role='alert'>内容渲染失败，请重新加载或检查 Markdown。</p>, toc: [], loading: false, error: '内容渲染失败' })
			})
		return () => {
			cancelled = true
		}
	}, [markdown])
	return result
}
