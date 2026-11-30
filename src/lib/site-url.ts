// Share one origin for RSS, sitemap, and sibling Personal OS apps.
export const SITE_ORIGIN = (
	process.env.NEXT_PUBLIC_SITE_URL ||
	process.env.SITE_URL ||
	'http://localhost:2025'
).replace(/\/$/, '')

const profilePages = process.env.NEXT_PUBLIC_PROFILE_PAGES === '1'

export const SLIDES_URL = process.env.NEXT_PUBLIC_SLIDES_URL || (profilePages ? '' : 'http://localhost:3030/')
export const ASTRO_WEBSITE_URL = process.env.NEXT_PUBLIC_WEBSITE_URL || (profilePages ? '' : 'http://localhost:4321/')
export const DOSSIER_URL = process.env.NEXT_PUBLIC_DOSSIER_URL || (profilePages ? '' : 'http://localhost:4322/')
