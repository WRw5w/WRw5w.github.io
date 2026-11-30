import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'

const LOCAL_ONLY_PREFIXES = ['public/live2d/unitychan/', 'public/unitychan/', 'public/local-model/']

function listPublicFromFilesystem(root) {
	const results = []
	function walk(relDir) {
		const absDir = path.join(root, relDir)
		if (!fs.existsSync(absDir)) return
		for (const entry of fs.readdirSync(absDir, { withFileTypes: true })) {
			if (entry.name.startsWith('.')) continue
			const relPath = `${relDir}/${entry.name}`.replace(/\\/g, '/')
			if (LOCAL_ONLY_PREFIXES.some(prefix => relPath === prefix.slice(0, -1) || relPath.startsWith(prefix))) continue
			if (entry.isDirectory()) walk(relPath)
			else if (!relPath.endsWith('.pem')) results.push(relPath)
		}
	}
	walk('public')
	return results.sort()
}

// A local preview may contain private or unlicensed, ignored model resources.
// Publish tracked public assets when inside a Git repository, or filtered public files otherwise.
export function copyTrackedPublic(root, destination, include = () => true) {
	let files
	try {
		files = execFileSync('git', ['ls-files', '-z', '--', 'public'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true })
			.split('\0')
			.filter(Boolean)
	} catch {
		files = listPublicFromFilesystem(root)
	}
	files = files.filter(include)
	for (const relative of files) {
		const target = path.join(destination, relative)
		fs.mkdirSync(path.dirname(target), { recursive: true })
		fs.copyFileSync(path.join(root, relative), target)
	}
	return files
}

// Rewrite only public asset roots, leaving Next router paths and remote URLs alone.
export function prefixPublicAssets(text, basePath, roots) {
	if (!basePath) return text
	const escape = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
	// Directory names can also be routes (/stw, /live2d): only match their children.
	const patterns = roots.map(({ name, directory }) => `${escape(name)}${directory ? '(?=/)' : '(?=[?"\'`\\s)>]|$)'}`)
	return text.replace(new RegExp('(["\'`(=])/(' + patterns.join('|') + ')', 'g'), (_, lead, root) => `${lead}${basePath}/${root}`)
}

export function redirectDocument(target) {
	const safe = target.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
	return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=${safe}"><title>正在跳转</title><a href="${safe}">继续访问</a></html>`
}
