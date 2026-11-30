import fs from 'node:fs'
import path from 'node:path'

const assetConfig = 'src/config/profile-public-assets.json'
const blogIndex = 'public/blogs/index.json'
const photoDirectory = 'public/images/pictures/resume/'
const showcaseDirectory = 'public/images/projects/showcase/'
const excludedDirectories = ['public/music/', 'public/live2d/', 'public/xingyin/', 'public/zenix-cat/', 'public/unitychan/', 'public/tsuyukusa-021/']

export function profileAssetFilter(root, posts) {
	const assets = JSON.parse(fs.readFileSync(path.join(root, assetConfig), 'utf8'))
	const slugs = new Set(posts.map(post => post.slug))
	return relative => {
		if (relative === 'public/xingyin/skins.mjs') return true
		if (excludedDirectories.some(directory => relative.startsWith(directory))) return false
		if (relative.startsWith(photoDirectory)) return assets.photos.includes(path.posix.basename(relative))
		if (relative.startsWith(showcaseDirectory)) return assets.showcase.includes(path.posix.basename(relative))
		if (relative.startsWith('public/blogs/') && relative.split('/').length > 3) return slugs.has(relative.split('/')[2])
		return true
	}
}

export function prepareProfilePages(workspace, posts) {
	const read = relative => JSON.parse(fs.readFileSync(path.join(workspace, relative), 'utf8'))
	const write = (relative, data) => fs.writeFileSync(path.join(workspace, relative), JSON.stringify(data, null, 2) + '\n')
	const update = (relative, fn) => write(relative, fn(read(relative)))
	const { photos } = read(assetConfig)

	write(blogIndex, posts)
	update('src/config/site-content.json', content => ({
		...content, hideEditButton: true, socialButtons: content.socialButtons.filter(button => button.type !== 'email')
	}))
	update('src/config/resume-snapshot.json', snapshot => ({ ...snapshot, profile: { ...snapshot.profile, email: '' } }))
	update('src/app/pictures/list.json', pictures => pictures.filter(picture => photos.includes(path.posix.basename(picture.image))))
	update('src/app/about/list.json', about => ({
		...about,
		content: about.content
			.replace(/ 与 \[优秀学生标兵 Slidev 答辩\]\(http:\/\/localhost:3030\/\)/g, '')
			.split('\n').filter(line => !line.includes('mailto:') && !line.includes('http://localhost:')).join('\n')
	}))

	for (const relative of [
		'public/blogs/personal-os-architecture/index.md',
		'src/app/projects/components/project-demo.tsx',
		'src/content/projects/personal-os/README.md',
		'src/features/assistant/page-guide.ts'
	]) {
		const filename = path.join(workspace, relative)
		if (!fs.existsSync(filename)) continue
		const text = fs.readFileSync(filename, 'utf8')
		fs.writeFileSync(filename, text.replace(/[A-Z]:\/acm\//g, ''))
	}
}
