export const BLOG_SLUG_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9_-]*$/

export function assertBlogSlug(slug: string): void {
	if (!slug || slug !== slug.trim() || slug === '.' || slug === '..' || !BLOG_SLUG_PATTERN.test(slug)) {
		throw new Error('文章路径仅允许字母、数字、连字符和下划线，且以字母或数字开头。')
	}
}
