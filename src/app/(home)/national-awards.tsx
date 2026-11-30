'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, Maximize2, X } from 'lucide-react'
import { DialogModal } from '@/components/dialog-modal'
import styles from './national-awards.module.css'

const awards = [
	{
		id: 'lanqiao-national',
		name: '蓝桥杯',
		track: 'Python 程序设计 · 大学 B 组',
		level: '全国总决赛一等奖',
		image: '/images/national-awards/lanqiao-national.webp',
		width: 814,
		height: 1152
	},
	{
		id: 'matibei-national',
		name: '码蹄杯',
		track: '本科院校赛道',
		level: '国赛金奖',
		image: '/images/national-awards/matibei-national.webp',
		width: 814,
		height: 1152
	},
	{
		id: 'baidu-national',
		name: '百度之星',
		track: '程序设计 · 人才专项赛道',
		level: '决赛金奖',
		image: '/images/national-awards/baidu-national.webp',
		width: 1152,
		height: 814
	}
]

const privatePreview = process.env.NEXT_PUBLIC_PRIVATE_AWARDS_PREVIEW === '1' && process.env.NEXT_PUBLIC_PROFILE_PAGES !== '1'

export function NationalAwards() {
	const [selected, setSelected] = useState<(typeof awards)[number] | null>(null)
	const [showOriginals, setShowOriginals] = useState(privatePreview)
	const close = () => setSelected(null)
	const certificateSource = (award: (typeof awards)[number]) => privatePreview && showOriginals ? `/api/local-certificates/${award.id}` : award.image

	return (
		<section className={styles.awards} aria-labelledby='national-awards-title'>
			<header className={styles.header}>
				<div>
					<p className={styles.context}>2026 · 程序设计竞赛</p>
					<h1 id='national-awards-title' className={styles.title}>全国竞赛获奖</h1>
				</div>
				<div className={styles.headerActions}>
					{privatePreview && (
						<button type='button' className={styles.previewSwitch} aria-pressed={showOriginals} onClick={() => setShowOriginals(value => !value)}>
							显示原件
						</button>
					)}
					<Link href='/projects/algorithm-archive' className={styles.archiveLink}>
						竞赛归档 <ArrowUpRight size={15} aria-hidden='true' />
					</Link>
				</div>
			</header>
			<div className={styles.gallery}>
				{awards.map((award, index) => (
					<figure key={award.name} className={styles.card} data-format={award.width > award.height ? 'landscape' : 'portrait'}>
						<button type='button' className={styles.stage} aria-label={`放大查看${award.name}${award.level}证书`} onClick={() => setSelected(award)}>
							<img className={styles.paper} src={certificateSource(award)} alt='' width={award.width} height={award.height} fetchPriority={index === 0 ? 'high' : undefined} />
							<span className={styles.expand} aria-hidden='true'><Maximize2 size={16} /></span>
						</button>
						<figcaption className={styles.caption}>
							<h2>{award.name}</h2>
							<strong>{award.level}</strong>
							<p>{award.track}</p>
						</figcaption>
					</figure>
				))}
			</div>
			<DialogModal open={selected !== null} onClose={close} className={styles.preview} ariaLabel={selected ? `${selected.name}${selected.level}证书` : '获奖证书'}>
				{selected && (
					<>
						<div className={styles.previewHeader}>
							<h2>{selected.name} · {selected.level}</h2>
							<button type='button' className={styles.close} onClick={close} aria-label='关闭证书预览' autoFocus><X size={21} /></button>
						</div>
						<img className={styles.previewImage} src={certificateSource(selected)} width={selected.width} height={selected.height} alt={`${selected.name}${selected.level}获奖证书`} />
					</>
				)}
			</DialogModal>
		</section>
	)
}
