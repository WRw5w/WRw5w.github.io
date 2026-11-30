'use client'

import { useState } from 'react'
import { Maximize2, X } from 'lucide-react'
import certificateGroups from '@/config/competition-certificates.json'
import { DialogModal } from '@/components/dialog-modal'
import styles from './competition-archive.module.css'

type AwardImage = { image: string; width: number; height: number }
type Certificate = AwardImage & {
	id: string
	name: string
	award: string
	photo?: boolean
	awardPhoto?: AwardImage
}
type Preview = { certificate: Certificate; kind: 'photo' | 'certificate' }

const privatePreview = process.env.NEXT_PUBLIC_PRIVATE_AWARDS_PREVIEW === '1' && process.env.NEXT_PUBLIC_PROFILE_PAGES !== '1'

export function CompetitionArchive({ title, logo }: { title: string; logo: string }) {
	const [selected, setSelected] = useState<Preview | null>(null)
	const [showOriginals, setShowOriginals] = useState(privatePreview)
	const close = () => setSelected(null)
	const media = (certificate: Certificate, kind: Preview['kind']) => {
		if (kind === 'photo') return { ...(certificate.awardPhoto ?? certificate), label: '获奖照片' }
		const image = privatePreview && showOriginals ? `/api/local-certificates/${certificate.id}` : certificate.image
		return { ...certificate, image, label: '获奖证书' }
	}
	const preview = selected && media(selected.certificate, selected.kind)

	return (
		<article className='project-detail'>
			<header data-ui-surface='hero' className='project-detail-heading'>
				<div className='project-detail-logo'>
					<img src={logo} alt='' width={72} height={72} />
				</div>
				<h1>{title}</h1>
			</header>
			<div className={styles.sections}>
				{certificateGroups.map(({ id, title: groupTitle, certificates }, groupIndex) => (
					<section key={id} aria-labelledby={id}>
						<div className={styles.groupHeading}>
							<h2 id={id} className='ui-section-heading'>{groupTitle}</h2>
							{groupIndex === 0 && privatePreview && (
								<button type='button' className='button-light' aria-pressed={showOriginals} onClick={() => setShowOriginals(value => !value)}>
									显示原件
								</button>
							)}
						</div>
						<div className={styles.wall} data-featured={groupIndex === 0 || undefined} data-two-rows={certificates.length > 5 || undefined}>
							{certificates.map((certificate: Certificate) => {
								const isPhoto = Boolean(certificate.photo || certificate.awardPhoto)
								const kind = isPhoto ? 'photo' : 'certificate'
								const thumbnail = media(certificate, kind)
								return (
									<figure className={styles.card} key={certificate.id}>
										<button type='button' data-photo={isPhoto || undefined}
											className={styles.imageButton} onClick={() => setSelected({ certificate, kind })} aria-label={`放大查看${certificate.name} ${certificate.award} ${thumbnail.label}`}>
											<img src={thumbnail.image} alt='' width={thumbnail.width} height={thumbnail.height} loading={groupIndex === 0 ? 'eager' : 'lazy'} />
											<Maximize2 className={styles.expand} size={16} aria-hidden='true' />
										</button>
										<figcaption className={styles.caption}>
											<h3>{certificate.name}</h3>
											<strong>{certificate.award}</strong>
										</figcaption>
									</figure>
								)
							})}
						</div>
					</section>
				))}
			</div>
			<DialogModal open={selected !== null} onClose={close} className='gallery-lightbox' ariaLabel={selected ? `${selected.certificate.name} ${selected.certificate.award}` : '奖项预览'}>
				{selected && preview && (
					<>
						<div className='gallery-lightbox-header'>
							<strong>{selected.certificate.name} · {selected.certificate.award}</strong>
							<div className={styles.previewActions}>
								{selected.certificate.awardPhoto && (
									<button type='button' className='button-light' onClick={() => setSelected({ certificate: selected.certificate, kind: selected.kind === 'photo' ? 'certificate' : 'photo' })}>
										{selected.kind === 'photo' ? '查看证书' : '查看照片'}
									</button>
								)}
								<button type='button' className='icon-button' onClick={close} aria-label='关闭奖项预览' autoFocus><X size={20} /></button>
							</div>
						</div>
						<div className='gallery-lightbox-image'>
							<img src={preview.image} alt={`${selected.certificate.name} ${selected.certificate.award} ${preview.label}`} width={preview.width} height={preview.height} />
						</div>
					</>
				)}
			</DialogModal>
		</article>
	)
}
