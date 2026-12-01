'use client'

import { useState } from 'react'
import { ArrowUpRight, Maximize2, X } from 'lucide-react'
import certificateGroups from '@/config/competition-certificates.json'
import { DialogModal } from '@/components/dialog-modal'
import styles from './competition-archive.module.css'

type AwardImage = { image: string; width: number; height: number }
type Certificate = AwardImage & {
	id: string
	name: string
	award: string
	awardPhoto?: AwardImage
}
type Preview = { certificate: Certificate; kind: 'photo' | 'certificate' }

const [national, collegiate, regional, supplemental] = certificateGroups
const xcpcRatingUrl = 'https://hei-maom.github.io/xcpcrating/#/player/%E5%BC%A0%E7%A8%8B%E6%99%B0%40%E8%A5%BF%E5%8D%97%E7%9F%B3%E6%B2%B9%E5%A4%A7%E5%AD%A6'
const galleryRows: Certificate[][] = [
	collegiate.certificates,
	[...national.certificates, ...supplemental.certificates.slice(0, 2)],
	regional.certificates.slice(0, 6),
	[...regional.certificates.slice(6), ...supplemental.certificates.slice(2)],
]
const privatePreview = process.env.NEXT_PUBLIC_PRIVATE_AWARDS_PREVIEW === '1' && process.env.NEXT_PUBLIC_PROFILE_PAGES !== '1'

export function CompetitionArchive({ title, logo }: { title: string; logo: string }) {
	const [selected, setSelected] = useState<Preview | null>(null)
	const [showOriginals, setShowOriginals] = useState(privatePreview)
	const close = () => setSelected(null)
	const certificateImage = (certificate: Certificate) => privatePreview && showOriginals ? `/api/local-certificates/${certificate.id}` : certificate.image
	const media = (certificate: Certificate, kind: Preview['kind']) => {
		if (kind === 'photo' && certificate.awardPhoto) return { ...certificate.awardPhoto, label: '获奖照片' }
		return { ...certificate, image: certificateImage(certificate), label: '获奖证书' }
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
				{[national, collegiate].map(({ id, title: groupTitle, certificates }, groupIndex) => (
					<section key={id} aria-labelledby={id}>
						<div className={styles.groupHeading}>
							<h2 id={id} className='ui-section-heading'>{groupTitle}</h2>
							{groupIndex === 0 && privatePreview && (
								<button type='button' className='button-light' aria-pressed={showOriginals} onClick={() => setShowOriginals(value => !value)}>
									显示原件
								</button>
							)}
						</div>
						<div className={styles.wall} data-featured={groupIndex === 0 || undefined}>
							{certificates.map((certificate: Certificate) => {
								const isPhoto = Boolean(certificate.awardPhoto)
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
						{id === collegiate.id && (
							<a href={xcpcRatingUrl} target='_blank' rel='noopener noreferrer' className={`text-link ${styles.ratingLink}`}>
								在 XCPC Rating 查看详细战绩 <ArrowUpRight size={15} aria-hidden='true' />
							</a>
						)}
					</section>
				))}
				<section aria-labelledby='certificate-gallery'>
					<div className={styles.groupHeading}>
						<h2 id='certificate-gallery' className='ui-section-heading'>证书陈列</h2>
					</div>
					<div className={styles.gallery}>
						{galleryRows.map(row => (
							<div className={styles.galleryRow} key={row[0].id}>
								{row.map(certificate => (
									<img key={certificate.id} src={certificateImage(certificate)}
										alt={`${certificate.name} ${certificate.award}`} width={certificate.width} height={certificate.height}
										style={{ flexGrow: certificate.width / certificate.height }} loading='lazy' decoding='async' />
								))}
							</div>
						))}
					</div>
				</section>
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
