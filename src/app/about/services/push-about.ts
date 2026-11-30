import * as ghClient from '@/lib/github-client'
import { commitFiles, fileTreeItem } from '@/lib/github-commit'

export type AboutData = {
	title: string
	description: string
	content: string
}

export async function pushAbout(data: AboutData, originalData?: AboutData): Promise<void> {
	await commitFiles({
		message: '更新关于页面',
		prepare: async ctx => {
			if (originalData && typeof ghClient.readTextFileFromRepo === 'function') {
				const remoteRaw = await ghClient.readTextFileFromRepo(ctx.token, ctx.owner, ctx.repo, 'src/app/about/list.json', ctx.baseCommit)
				if (remoteRaw !== null && JSON.stringify(JSON.parse(remoteRaw)) !== JSON.stringify(originalData)) {
					throw new Error('关于页内容已在远程变化，请保留修改并重新加载后再保存。')
				}
			}
			const sha = await ctx.blobFromJson(data)
			return { treeItems: [fileTreeItem('src/app/about/list.json', sha)] }
		}
	})
}
