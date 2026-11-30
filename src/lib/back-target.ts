export function backTarget(pathname: string) {
	const path = pathname.replace(/\/+$/, '')
	if (path.startsWith('/blog/')) return '/blog'
	if (path.startsWith('/projects/')) return '/projects'
	if (path.startsWith('/pictures/')) return '/pictures'
	if (path.startsWith('/write/')) return '/blog'
	if (['/image-toolbox', '/svgs', '/clock'].includes(path)) return '/share'
	return '/'
}
