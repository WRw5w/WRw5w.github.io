import * as ghClient from '@/lib/github-client'
import { commitFiles, addHashedImage, fileTreeItem } from '@/lib/github-commit'
import type { TreeItem } from '@/lib/github-client'
import type { Project } from '../components/project-card'
import type { MediaItem } from '@/components/media-upload-dialog'
import { toast } from 'sonner'

export type PushProjectsParams = {
	projects: Project[]
	originalProjects?: Project[]
	imageItems?: Map<string, MediaItem>
}

export async function pushProjects(params: PushProjectsParams): Promise<Project[]> {
	const { projects, originalProjects, imageItems } = params
	if (projects.some(project => project.image.startsWith('blob:') && imageItems?.get(project.url)?.type !== 'file')) {
		throw new Error('项目图片缺少上传文件，请重新选择图片。')
	}

	return commitFiles<Project[]>({
		message: '更新项目列表',
		prepare: async ctx => {
			if (originalProjects && typeof ghClient.readTextFileFromRepo === 'function') {
				const remoteRaw = await ghClient.readTextFileFromRepo(ctx.token, ctx.owner, ctx.repo, 'src/app/projects/list.json', ctx.baseCommit)
				if (remoteRaw !== null && JSON.stringify(JSON.parse(remoteRaw)) !== JSON.stringify(originalProjects)) {
					throw new Error('项目列表已在远程变化，请保留当前编辑并重新加载后再保存。')
				}
			}

			const treeItems: TreeItem[] = []
			const uploadedHashes = new Set<string>()
			let updatedProjects = [...projects]

			if (imageItems && imageItems.size > 0) {
				toast.info('正在上传图片...')
				for (const [url, imageItem] of imageItems.entries()) {
					if (imageItem.type !== 'file') continue

					const { publicPath, treeItem } = await addHashedImage(ctx, imageItem.file, 'images/project', uploadedHashes)
					if (treeItem) treeItems.push(treeItem)
					updatedProjects = updatedProjects.map(p => (p.url === url ? { ...p, image: publicPath } : p))
				}
			}

			const sha = await ctx.blobFromJson(updatedProjects)
			treeItems.push(fileTreeItem('src/app/projects/list.json', sha))
			return { treeItems, result: updatedProjects }
		}
	})
}
