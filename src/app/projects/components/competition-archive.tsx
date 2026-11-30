'use client'

import { useState } from 'react'
import { Maximize2, X } from 'lucide-react'
import certificateGroups from '@/config/competition-certificates.json'
import { DialogModal } from '@/components/dialog-modal'
import styles from './competition-archive.module.css'

type Certificate = (typeof certificateGroups)[number]['certificates'][number]

const privatePreview = process.env.NEXT_PUBLIC_PRIVATE_AWARDS_PREVIEW === '1' && process.env.NEXT_PUBLIC_PROFILE_PAGES !== '1'
const mediaLabel = (entry: Certificate) => entry.photo ? '获奖照片' : '获奖证书'

export function CompetitionArchive({ title, logo }: { title: string; logo: string }) {
	const [selected, setSelected] = useState<Certificate | null>(null)
	const [showOriginals, setShowOriginals] = useState(privatePreview)
	const close = () => setSelected(null)
	const source = (certificate: Certificate) => privatePreview && showOriginals && !certificate.photo ? `/api/local-certificates/${certificate.id}` : certificate.image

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
						<div className={id === 'regional-contests' ? styles.wall : styles.grid} data-featured={groupIndex === 0 || undefined}>
							{certificates.map(certificate => (
								<figure className={styles.card} key={certificate.id}>
									<button type='button' data-ui-surface={id === 'regional-contests' ? undefined : 'well'} data-photo={certificate.photo || undefined}
										className={styles.imageButton} onClick={() => setSelected(certificate)} aria-label={`放大查看${certificate.name} ${certificate.award} ${mediaLabel(certificate)}`}>
										<img src={source(certificate)} alt='' width={certificate.width} height={certificate.height} loading={groupIndex === 0 ? 'eager' : 'lazy'} />
										<Maximize2 className={styles.expand} size={16} aria-hidden='true' />
									</button>
									<figcaption className={styles.caption}>
										<h3>{certificate.name}</h3>
										<strong>{certificate.award}</strong>
									</figcaption>
								</figure>
							))}
						</div>
					</section>
				))}
			</div>
			<DialogModal open={selected !== null} onClose={close} className='gallery-lightbox' ariaLabel={selected ? `${selected.name} ${selected.award}` : '证书预览'}>
				{selected && (
					<>
						<div className='gallery-lightbox-header'>
							<strong>{selected.name} · {selected.award}</strong>
							<button type='button' className='icon-button' onClick={close} aria-label='关闭证书预览' autoFocus><X size={20} /></button>
						</div>
						<div className='gallery-lightbox-image'>
							<img src={source(selected)} alt={`${selected.name} ${selected.award} ${mediaLabel(selected)}`} width={selected.width} height={selected.height} />
						</div>
					</>
				)}
			</DialogModal>
		</article>
	)
}
