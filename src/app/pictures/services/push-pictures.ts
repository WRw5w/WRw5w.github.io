import { commitFiles, addHashedImage, fileTreeItem } from '@/lib/github-commit'
import { readTextFileFromRepo, type TreeItem } from '@/lib/github-client'
import type { MediaItem } from '@/components/media-upload-dialog'
import { toast } from 'sonner'
import type { Picture } from '../types'

export type PushPicturesParams = {
	pictures: Picture[]
	originalPictures?: Picture[]
	imageItems?: Map<string, MediaItem>
}

function collectImageUrls(pictures: Picture[]): Set<string> {
	const urls = new Set<string>()
	for (const picture of pictures) {
		if (picture.image) urls.add(picture.image)
		picture.images?.forEach(url => urls.add(url))
	}
	return urls
}

export async function pushPictures(params: PushPicturesParams): Promise<Picture[]> {
	const { pictures, originalPictures, imageItems } = params
	for (const picture of pictures) {
		const urls = picture.images?.length ? picture.images : picture.image ? [picture.image] : []
		if (urls.some((url, index) => url.startsWith('blob:') && imageItems?.get(`${picture.id}::${index}`)?.type !== 'file')) {
			throw new Error('相册图片缺少上传文件，请重新选择图片。')
		}
	}

	return commitFiles<Picture[]>({
		message: '更新图床列表',
		prepare: async ctx => {
			toast.info('正在检查远程相册基线...')
			const previousListJson = await readTextFileFromRepo(ctx.token, ctx.owner, ctx.repo, 'src/app/pictures/list.json', ctx.baseCommit)
			if (originalPictures && previousListJson !== null) {
				if (JSON.stringify(JSON.parse(previousListJson)) !== JSON.stringify(originalPictures)) {
					throw new Error('相册已在远程变化，为避免覆盖其他标签页的修改，请重新加载后再保存。')
				}
			}

			const treeItems: TreeItem[] = []
			const uploadedHashes = new Set<string>()
			let updatedPictures = [...pictures]

			if (imageItems && imageItems.size > 0) {
				toast.info('正在上传图片...')
				for (const [key, imageItem] of imageItems.entries()) {
					if (imageItem.type !== 'file') continue

					const { publicPath, treeItem } = await addHashedImage(ctx, imageItem.file, 'images/pictures', uploadedHashes)
					if (treeItem) treeItems.push(treeItem)

					const [groupId, indexStr] = key.split('::')
					const imageIndex = Number(indexStr) || 0

					updatedPictures = updatedPictures.map(p => {
						if (p.id !== groupId) return p

						const currentImages = p.images && p.images.length > 0 ? p.images : p.image ? [p.image] : []
						const nextImages = currentImages.map((img, idx) => (idx === imageIndex ? publicPath : img))

						return { ...p, image: undefined, images: nextImages }
					})
				}
			}

			const currentImageUrls = collectImageUrls(updatedPictures)

			if (previousListJson) {
				try {
					const previousPictures: Picture[] = JSON.parse(previousListJson)
					const baselineUrls = originalPictures ? collectImageUrls(originalPictures) : collectImageUrls(previousPictures)

					for (const url of baselineUrls) {
						if (!currentImageUrls.has(url) && url.startsWith('/images/pictures/')) {
							const filename = url.replace('/images/pictures/', '')
							treeItems.push(fileTreeItem(`public/images/pictures/${filename}`, null))
						}
					}
				} catch (error) {
					console.error('Failed to parse previous list.json:', error)
				}
			}

			const sha = await ctx.blobFromJson(updatedPictures)
			treeItems.push(fileTreeItem('src/app/pictures/list.json', sha))
			return { treeItems, result: updatedPictures }
		}
	})
}
