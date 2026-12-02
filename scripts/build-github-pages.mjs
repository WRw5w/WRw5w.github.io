import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import { copyTrackedPublic, prefixPublicAssets, redirectDocument } from './pages-paths.mjs'
import { prepareProfilePages, profileAssetFilter } from './prepare-profile-pages.mjs'
import { parseContributions, contributionSource, contributionUsername } from '../src/features/github/contributions.ts'

const root = fileURLToPath(new URL('../', import.meta.url))
const githubDefaults = JSON.parse(fs.readFileSync(path.join(root, 'src/config/github.json'), 'utf8'))
const projectRedirects = JSON.parse(fs.readFileSync(path.join(root, 'src/config/project-redirects.json'), 'utf8'))
const profilePages = process.env.PAGES_PROFILE === '1'
const rawBasePath = process.env.PAGES_BASE_PATH ?? (profilePages ? '/' : `/${githubDefaults.repo}`)
const basePath = rawBasePath === '/' ? '' : rawBasePath.replace(/\/+$/, '')
const siteOrigin = (process.env.PAGES_SITE_ORIGIN || `https://${githubDefaults.owner.toLowerCase()}.github.io`).replace(/\/+$/, '')
const siteUrl = `${siteOrigin}${basePath}`

function makeOfflineContributionsFallback() {
	const todayUtc = Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate())
	const days = Array.from({ length: 365 }, (_, index) => ({
		date: new Date(todayUtc - (364 - index) * 86_400_000).toISOString().slice(0, 10),
		count: 0,
		level: 0
	}))
	return { username: contributionUsername, days, total: 0, activeDays: 0 }
}

const previewRoot = path.join(root, '.local-preview')
fs.mkdirSync(previewRoot, { recursive: true })
const workspace = fs.mkdtempSync(path.join(previewRoot, 'pages-build-'))
const read = relative => fs.readFileSync(path.join(root, relative), 'utf8')
const write = (relative, text) => {
	const target = path.join(workspace, relative)
	fs.mkdirSync(path.dirname(target), { recursive: true })
	fs.writeFileSync(target, text)
}
const posts = JSON.parse(read('public/blogs/index.json')).filter(post => !post.hidden)
const assetRoots = fs
	.readdirSync(path.join(root, 'public'), { withFileTypes: true })
	.filter(entry => !entry.name.startsWith('.'))
	.map(entry => ({ name: entry.name, directory: entry.isDirectory() }))
const textTypes = new Set(['.ts', '.tsx', '.js', '.mjs', '.json', '.css', '.md', '.html', '.svg', '.txt', '.xml'])

// Build a separate copy: the live development checkout and its server stay intact.
for (const name of ['src', 'package.json', 'pnpm-lock.yaml', 'pnpm-workspace.yaml', 'tsconfig.json', 'global.d.ts', 'postcss.config.mjs']) {
	if (fs.existsSync(path.join(root, name))) fs.cpSync(path.join(root, name), path.join(workspace, name), { recursive: true })
}
copyTrackedPublic(root, workspace, profilePages ? profileAssetFilter(root, posts) : undefined)
if (profilePages) prepareProfilePages(workspace, posts)
function rewriteTree(directory) {
	for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
		const filename = path.join(directory, entry.name)
		if (entry.isDirectory()) rewriteTree(filename)
		else if (textTypes.has(path.extname(filename))) {
			const text = fs.readFileSync(filename, 'utf8')
			const patched = prefixPublicAssets(text, basePath, assetRoots)
			if (patched !== text) fs.writeFileSync(filename, patched)
		}
	}
}
rewriteTree(path.join(workspace, 'src'))
rewriteTree(path.join(workspace, 'public'))

// GitHub Pages serves files only; no API handlers are exported.
fs.rmSync(path.join(workspace, 'src/app/api'), { recursive: true })
// blog/[id]/page.tsx already exports generateStaticParams & pre-renders article HTML; only wrap write/[slug].
{
	const relative = 'src/app/write/[slug]'
	fs.renameSync(path.join(workspace, relative, 'page.tsx'), path.join(workspace, relative, 'client-page.tsx'))
	write(
		`${relative}/page.tsx`,
		`import Page from './client-page'\nexport function generateStaticParams(){return ${JSON.stringify(posts.map(post => ({ slug: post.slug })))}}\nexport default function StaticPage(){return <Page/>}\n`
	)
}
write(
	'next.config.mjs',
	`export default {
 output:'export',basePath:${JSON.stringify(basePath)},trailingSlash:true,
 images:{unoptimized:true},devIndicators:false,reactCompiler:true,
 env:${JSON.stringify({ NEXT_PUBLIC_SITE_URL: siteUrl, NEXT_PUBLIC_BASE_PATH: basePath, NEXT_PUBLIC_PROFILE_PAGES: profilePages ? '1' : '0', NEXT_PUBLIC_PRIVATE_AWARDS_PREVIEW: '0' })},
 turbopack:{root:process.env.PAGES_BUILD_ROOT || process.cwd(),rules:{'*.svg':{loaders:['@svgr/webpack'],as:'*.js'}}}
}\n`
)
const snapshotFile = 'public/data/github-contributions.json'
let contributions
try {
	const snapshot = await fetch(contributionSource, { signal: AbortSignal.timeout(12000) })
	if (!snapshot.ok) throw new Error(`Contribution snapshot failed: ${snapshot.status}`)
	contributions = parseContributions(await snapshot.json())
} catch {
	const cache = path.join(root, '.next/cache/fetch-cache')
	if (fs.existsSync(cache))
		for (const name of fs.readdirSync(cache)) {
			const filename = path.join(cache, name)
			if (Date.now() - fs.statSync(filename).mtimeMs > 7 * 86400000) continue
			try {
				const cached = JSON.parse(fs.readFileSync(filename, 'utf8')).data
				if (cached?.url === contributionSource && cached.status === 200) {
					contributions = parseContributions(JSON.parse(Buffer.from(cached.body, 'base64').toString('utf8')))
					console.warn('Using verified cached GitHub contribution response through', contributions.days.at(-1).date)
					break
				}
			} catch {
				/* Ignore unrelated or malformed cache entries. */
			}
		}
	if (!contributions && !profilePages) {
		console.warn('Contribution service unavailable and no cache present; using zeroed offline calendar fallback.')
		contributions = makeOfflineContributionsFallback()
	}
}
if (contributions) write(snapshotFile, JSON.stringify(contributions))
const widget = path.join(workspace, 'src/features/github/contribution-widget.tsx')
fs.writeFileSync(
	widget,
	fs
		.readFileSync(widget, 'utf8')
		.replace("'/api/github/contributions'", `'${basePath}/data/github-contributions.json'`)
		.replace('公开贡献数据 · 约每小时更新 · 包含提交、PR 等活动', '公开贡献数据 · 静态构建时更新 · 包含提交、PR 等活动')
)

const build = spawnSync(process.execPath, [path.join(root, 'node_modules/next/dist/bin/next'), 'build'], {
	cwd: workspace,
	stdio: 'inherit',
	env: { ...process.env, PAGES_BUILD_ROOT: root }
})
if (build.status !== 0) process.exit(build.status || 1)
const output = path.join(workspace, 'out')
rewriteTree(output)
function flattenSegments(directory) {
	for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
		const filename = path.join(directory, entry.name)
		if (entry.isDirectory()) flattenSegments(filename)
		else if (entry.name.endsWith('.txt')) {
			const parts = path.relative(output, filename).split(path.sep)
			const index = parts.findIndex(part => part.startsWith('__next.'))
			if (index !== -1 && index < parts.length - 1) {
				fs.copyFileSync(filename, path.join(output, ...parts.slice(0, index), parts.slice(index).join('.')))
			}
		}
	}
}
flattenSegments(output)
if (basePath) {
	for (const name of ['rss.xml', 'sitemap.xml']) {
		const filename = path.join(output, name)
		if (fs.existsSync(filename)) fs.writeFileSync(filename, fs.readFileSync(filename, 'utf8').replaceAll(`${basePath}${basePath}/`, `${basePath}/`))
	}
}
for (const [relative, target] of [
	...Object.entries(projectRedirects).map(([slug, target]) => [`projects/${slug}`, target]),
	['assistant', `${basePath}/?chat=1`],
	['pictures/stories', `${basePath}/pictures/`],
	...(profilePages ? [['live2d', `${basePath}/`]] : []),
	['zh', `${basePath}/`],
	['en', `${basePath}/`]
]) {
	fs.mkdirSync(path.join(output, relative), { recursive: true })
	fs.writeFileSync(path.join(output, relative, 'index.html'), redirectDocument(target))
}
const gitRev = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8', windowsHide: true })
const sourceRev = gitRev.status === 0 && gitRev.stdout.trim() ? gitRev.stdout.trim() : 'local-untracked'
fs.writeFileSync(path.join(output, '.nojekyll'), '')
fs.writeFileSync(path.join(output, 'build-info.json'), JSON.stringify({ source: sourceRev, builtAt: new Date().toISOString(), basePath, articles: posts.length }))
fs.copyFileSync(path.join(root, 'LICENSE'), path.join(output, 'LICENSE'))
fs.copyFileSync(path.join(root, 'NOTICE'), path.join(output, 'NOTICE'))
fs.cpSync(path.join(root, 'LICENSES'), path.join(output, 'LICENSES'), { recursive: true })
fs.writeFileSync(path.join(previewRoot, 'pages-output.json'), JSON.stringify({ workspace, output, basePath, siteUrl, profilePages, articles: posts.length }, null, 2))
console.log(JSON.stringify({ output, basePath, siteUrl, profilePages, articles: posts.length }, null, 2))
