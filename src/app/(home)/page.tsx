'use client'

import Link from 'next/link'
import { ArrowUpRight, Presentation, Rss, UserRound } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useConfigStore } from './stores/config-store'
import { useBlogIndex } from '@/hooks/use-blog-index'
import { articleHref } from '@/features/discovery/catalog'
import { ContributionWidget } from '@/features/github/contribution-widget'
import { projectShowcases } from '@/content/project-showcases'
import { authorAvatar } from '@/config/brand-assets'
import projectRedirects from '@/config/project-redirects.json'
import publicContact from '@/config/homepage-contact.json'
import resumeSnapshot from '@/config/resume-snapshot.json'
import { ASTRO_WEBSITE_URL, DOSSIER_URL, SLIDES_URL } from '@/lib/site-url'
import { THEME_CHOICES, useAppearance } from '@/features/appearance/theme'
import { BENTO_ACCENTS, BENTO_STYLES } from '@/features/appearance/theme-model'
import { BentoCard } from '@/features/bento/bento-card'
import { ProjectDiagramPreview } from '../projects/components/project-diagram'
import { MiniWireframeGlobe, ParquetWaveGrid, RippleTrailGrid, WavePatternGrid } from '@/features/bento/bento-backgrounds'
import { TimeZoneBentoCard } from '@/features/bento/timezone-card'
import { ZenbotTurntable } from '@/features/zenbot/zenbot-turntable'
import { PixelGithubIcon, PixelHeartButton, PixelLaughIcon } from '@/features/zenbot/pixel-icons'
import styles from './home.module.css'

const STACK_GROUPS: { group: string; href?: string; items: (string | { label: string; href: string })[] }[] = [
	{
		group: '算法与程序设计 · ALGORITHM',
		href: '/projects/algorithm-archive',
		items: ['Python', 'C / C++', '数据结构与图论', 'ICPC 铜牌', '蓝桥杯国一', '百度之星金奖', '码蹄杯金奖']
	},
	{
		group: '智能体工程探索 · AGENT',
		items: [
			{ label: 'TaskWatcher 架构', href: projectRedirects.taskwatcher },
			{ label: 'ai_help_chat', href: projectRedirects['ai-help-chat'] },
			{ label: 'distill_pipeline', href: projectRedirects['distill-pipeline'] },
			'Codex 工作流',
			'MCP / Skill'
		]
	},
	{
		group: 'AI 与系统学习 · LEARNING',
		items: ['JYY 生成式软件工程', 'D2L 动手学深度学习']
	},
	{
		group: '个人工具 · TOOLING',
		items: ['Codex', 'Antigravity', 'WSL2', 'LaTeX', 'Git']
	}
]

const marqueeShots = Object.entries(projectShowcases).flatMap(([slug, showcase]) =>
	showcase.shots.slice(0, 2).map(shot => ({
		id: `${slug}-${shot.id}`,
		src: shot.src,
		title: shot.title,
		diagram: shot.diagram
	}))
)

function ProjectMarqueeRow({ shots, className }: { shots: typeof marqueeShots; className: string }) {
	return (
		<div className={className}>
			{[...shots, ...shots].map((shot, index) =>
				shot.diagram ? (
					<div key={`${shot.id}-${index}`} className={styles.marqueeTile}>
						<ProjectDiagramPreview diagram={shot.diagram} title={shot.title} />
					</div>
				) : (
					<img key={`${shot.id}-${index}`} className={styles.marqueeTile} src={shot.src} alt='' loading='lazy' />
				)
			)}
		</div>
	)
}

export default function Home() {
	const { siteContent } = useConfigStore()
	const appearance = useAppearance()
	const { items } = useBlogIndex()
	const latestPost = items[0]
	const totalArticles = items.length || 6
	const { profile } = resumeSnapshot
	const github = siteContent.socialButtons.find(button => button.id === 'github' && button.value.trim())
	const gridRef = useRef<HTMLDivElement>(null)
	const [easterEggTip, setEasterEggTip] = useState(false)
	const row1 = marqueeShots.slice(0, Math.ceil(marqueeShots.length / 2))
	const row2 = marqueeShots.slice(Math.ceil(marqueeShots.length / 2))
	const summonZenbot = () => {
		window.dispatchEvent(new Event('zenix.companion.recall'))
		setEasterEggTip(true)
	}
	useEffect(() => {
		if (!easterEggTip) return
		const timer = setTimeout(() => setEasterEggTip(false), 2400)
		return () => clearTimeout(timer)
	}, [easterEggTip])

	useEffect(() => {
		const animations: Animation[] = []
		const run = () => {
			if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
			animations.forEach(animation => animation.cancel())
			animations.length = 0
			document.querySelectorAll<HTMLElement>('.bento-card').forEach((card, index) => {
				animations.push(card.animate({ opacity: [0, 1], translate: ['0 8px', '0 0'] }, { duration: 400, delay: index * 35, easing: 'ease-out' }))
			})
		}
		window.addEventListener('grid:reveal-start', run)
		if (document.documentElement.classList.contains('grid-revealed')) run()
		return () => {
			window.removeEventListener('grid:reveal-start', run)
			animations.forEach(animation => animation.cancel())
		}
	}, [])

	return (
		<div className={styles.bentoPage}>
			<section ref={gridRef} className={styles.bentoGrid} aria-label='个人主页 Bento 概览'>
				{/* 1. Intro Card (col-span-3 row-span-4) + Rotating Zenbot Turntable */}
				<BentoCard className={styles.cellIntro}>
					<div className={styles.introInner}>
						<div className={styles.introCopy}>
							<div>
								<div className={styles.welcomeRow}>
									<img src={authorAvatar} alt={`${siteContent.meta.username} 头像`} width={28} height={28} className={styles.miniAvatar} />
									<span className={styles.welcomeTag}>PERSONAL OS · ARCHIVE &amp; LAB</span>
								</div>
								<h1 className={styles.heroTitle}>
									你好，我是 <span>{siteContent.meta.username}</span>
								</h1>
								<p className={styles.heroLead}>
									{profile.school} · {profile.major} {profile.cohort}本科生（
									<a href={`${projectRedirects['personal-os']}#/3`} className={styles.gpaLink}>
										年级专业 GPA 排名 <strong>第 {profile.gpaRank} 名</strong>
									</a>
									，综测专业第 {profile.comprehensiveRank} 名）。探索 <strong>智能体系统架构</strong>，也打 <strong>程序设计竞赛</strong>。
								</p>
								<p className={styles.heroSub}>
									这里连接本地 <strong>resume 个人档案</strong>、<strong>{totalArticles} 篇复盘笔记</strong>、TaskWatcher 架构探索、蓝桥杯国一 / 百度之星国金 / 码蹄杯国金记录与 17 页 Slidev 答辩。右侧的 <strong>Zenbot</strong> 可以拖动旋转，也能点右下角找她导览。
								</p>
							</div>

							<div className={styles.introButtons}>
								{github && (
									<a href={github.value} target='_blank' rel='noreferrer' className={styles.bentoActionBtn} aria-label='GitHub 主页' title='GitHub'>
										<PixelGithubIcon className='h-4 w-4' />
										<span>GitHub</span>
									</a>
								)}
								{SLIDES_URL && (
									<a href={SLIDES_URL} target='_blank' rel='noreferrer' className={styles.bentoActionBtn} title='打开优秀学生标兵 Slidev 答辩'>
										<Presentation size={15} />
										<span>Slidev 答辩</span>
									</a>
								)}
								<Link href='/about' className={styles.bentoActionBtn} title='关于张程晰'>
									<UserRound size={15} />
									<span>关于我</span>
								</Link>
								<div className={styles.easterWrap}>
									<button type='button' className={`${styles.bentoActionBtn} ${styles.zenbotCallBtn}`} onClick={summonZenbot} aria-label='召唤 Zenbot 导览'>
										<PixelLaughIcon className='h-4 w-4' />
										<span>召唤 Zenbot</span>
									</button>
									{easterEggTip && <span className={styles.easterBubble}>嗨！Zenbot 已在下方就位～</span>}
								</div>
							</div>
						</div>

						<ZenbotTurntable />
					</div>
				</BentoCard>

				{/* 2. Stack & Learning Card (col-span-1 row-span-6) */}
				<BentoCard title='Stack & Focus · 技术与积累' className={styles.cellStack}>
					<div className={styles.stackWrap}>
						{STACK_GROUPS.map(({ group, href, items: chips }) => {
							const content = (
								<>
									<span className={styles.stackLabel}>
										{group}
										{href && <ArrowUpRight size={13} aria-hidden='true' />}
									</span>
									<span className={styles.chipList}>
										{chips.map(chip =>
											typeof chip === 'string' ? (
												<span key={chip} className={styles.chip}>{chip}</span>
											) : (
												<a key={chip.label} href={chip.href} className={`${styles.chip} ${styles.chipLink}`}>
													{chip.label} <ArrowUpRight size={11} aria-hidden='true' />
												</a>
											)
										)}
									</span>
								</>
							)
							return href ? (
								<Link key={group} href={href} className={`${styles.stackGroup} ${styles.stackGroupLink}`} aria-label='算法与程序设计，查看竞赛证书'>
									{content}
								</Link>
							) : (
								<div key={group} className={styles.stackGroup}>{content}</div>
							)
						})}
						<div className={styles.stackFooter}>
							<Link href='/blog' className={styles.inlineAccentLink}>
								查看全部文章 <ArrowUpRight size={14} />
							</Link>
						</div>
					</div>
				</BentoCard>

				{/* 3. Contacts & Personal OS Entries Card (col-span-1 row-span-4) */}
				<BentoCard className={styles.cellContacts}>
					<div className={styles.contactsWrap}>
						<div>
							<span className={styles.cardKicker}>PERSONAL OS &amp; CONNECT</span>
							<h2 className={styles.cardHeading}>档案入口与联系</h2>
						</div>

						<address className={styles.contactAddress}>
							<span className={styles.metaTitle}>基本与联系</span>
							<p>电话 · <a href={`tel:+86${publicContact.phone}`}>{publicContact.phone}</a></p>
							<p>邮箱 · <a href={`mailto:${publicContact.email}`}>{publicContact.email}</a></p>
							<p>{profile.school} · {profile.campus}</p>
							<p>
								GitHub ·{' '}
								<a href={profile.github} target='_blank' rel='noreferrer'>
									{profile.handle} ↗
								</a>
							</p>
						</address>

						<div className={styles.socialSection}>
							<span className={styles.metaTitle}>Personal OS 视图</span>
							<ul className={styles.socialList}>
								{[
									[SLIDES_URL, '标兵答辩 Slidev'],
									[DOSSIER_URL, '工程档案集 (Astro)'],
									[ASTRO_WEBSITE_URL, 'Astro 极简主页']
								].filter(([href]) => href).map(([href, label]) => (
									<li key={href}>
										<a href={href} target='_blank' rel='noreferrer'>{label} ↗</a>
									</li>
								))}
								<li>
									<Link href='/pictures'>赛场与日常相册</Link>
								</li>
								<li>
									<Link href='/rss.xml'>
										RSS 订阅源 <Rss size={12} />
									</Link>
								</li>
							</ul>
						</div>
					</div>
				</BentoCard>

				{/* 4. Live Dual TimeZone Card (col-span-1 row-span-2) */}
				<TimeZoneBentoCard className={styles.cellTimezone} />

				{/* 5. Selected Projects Marquee Card (col-span-1 row-span-2) */}
				<BentoCard
					href='/projects'
					arrowCorner
					className={styles.cellMarquee}
					background={
						<div className={styles.marqueeBg} aria-hidden='true'>
							<div className={styles.marqueeFadeLeft} />
							<div className={styles.marqueeFadeRight} />
							<ProjectMarqueeRow shots={row1} className={styles.marqueeRowLeft} />
							<ProjectMarqueeRow shots={row2} className={styles.marqueeRowRight} />
						</div>
					}>
					<div className={styles.overlayCardContent}>
						<span className={styles.cardKicker}>SELECTED WORKS</span>
						<h2 className={styles.cardHeading}>项目与竞赛归档</h2>
						<p className={styles.overlaySub}>distill_pipeline · AI-Help-Chat · TaskWatcher · 竞赛归档</p>
					</div>
				</BentoCard>

				{/* 6. Now Status Card (col-span-1 row-span-1) */}
				<BentoCard className={styles.cellNow}>
					<div className={styles.nowWrap}>
						<div className={styles.nowHeader}>
							<div className={styles.nowTitleGroup}>
								<h2>Now · 近况</h2>
								<span className={styles.nowBadge}>持续记录</span>
							</div>
							<span className={styles.pulseDot} aria-hidden='true' />
						</div>
						<p className={styles.nowText}>
							{latestPost ? (
								<>
									最新整理：
									<Link href={articleHref(latestPost.slug)}>《{latestPost.title || latestPost.slug}》</Link>
								</>
							) : (
								'正在推进 Personal OS 数字档案、智能体任务监控探索与算法训练'
							)}
						</p>
					</div>
				</BentoCard>

				{/* 7. Toolbox & Lab Ripple Card (col-span-1 row-span-1) */}
				<BentoCard href='/share' arrowCorner className={styles.cellPlayground} background={<RippleTrailGrid />}>
					<div className={styles.compactFeature}>
						<span className={styles.cardKicker}>TOOLBOX &amp; LAB</span>
						<h2 className={styles.cardHeading}>工具箱与实验</h2>
						<span className={styles.microHint}>WebP 转换 · 图标库 · 实用收藏</span>
					</div>
				</BentoCard>

				{/* 8. Guestbook Parquet Card (col-span-1 row-span-1) */}
				<BentoCard href='/guestbook' arrowCorner className={styles.cellGuestbook} background={<ParquetWaveGrid />}>
					<div className={styles.compactFeature}>
						<span className={styles.cardKicker}>GUESTBOOK</span>
						<h2 className={styles.cardHeading}>
							留言板 <MessageSquareHeartIcon />
						</h2>
						<span className={styles.microHint}>踩一脚 · 留张便签与红心</span>
					</div>
				</BentoCard>

				{/* 9. Blog entry */}
				<BentoCard href='/blog' arrowCorner className={styles.cellBlog} background={<WavePatternGrid variant='radial' />}>
					<div className={styles.blogCopy}>
						<span className={styles.cardKicker}>{totalArticles} POSTS</span>
						<h2>博客</h2>
					</div>
				</BentoCard>

				{/* 10. Knowledge Globe Card (col-span-1 row-span-1) */}
				<BentoCard href='/stw' arrowCorner className={styles.cellGlobe}>
					<div className={styles.globeRow}>
						<MiniWireframeGlobe size={52} />
						<div className={styles.globeCopy}>
							<span className={styles.cardKicker}>STW</span>
							<h2>Stop the World</h2>
						</div>
					</div>
				</BentoCard>

				{/* 11. Theme & Style Switcher Card (col-span-1 row-span-1) */}
				<BentoCard className={styles.cellTheme}>
					<div className={styles.themeCardWrap}>
						<div className={styles.themeModeRow} role='group' aria-label='背景颜色'>
							{THEME_CHOICES.map(({ value, label, Icon }) => (
								<button key={value} type='button' className={styles.styleMiniPill}
									aria-pressed={appearance?.preference === value} onClick={() => appearance?.choose(value)}>
									<Icon size={12} aria-hidden='true' />
									{label}
								</button>
							))}
						</div>
						<div className={styles.swatchRow} role='group' aria-label='快速切换强调色'>
							{BENTO_ACCENTS.map(item => (
								<button
									key={item.id}
									type='button'
									className={'bento-swatch' + (appearance?.accent === item.id ? ' is-active' : '')}
									style={{ '--swatch-color': item.color } as React.CSSProperties}
									aria-label={item.label}
									aria-pressed={appearance?.accent === item.id}
									title={item.label}
									onClick={() => appearance?.chooseAccent(item.id)}
								/>
							))}
						</div>
						<div className={styles.stylePillsRow} role='group' aria-label='快速切换 UI 材质'>
							{BENTO_STYLES.map(item => (
								<button
									key={item.id}
									type='button'
									className={styles.styleMiniPill}
									aria-pressed={appearance?.style === item.id}
									onClick={() => appearance?.chooseStyle(item.id)}>
									{item.english}
								</button>
							))}
						</div>
					</div>
				</BentoCard>
			</section>

			<div className={`bento-card ${styles.contribWrap}`}>
				<ContributionWidget />
			</div>

			<footer className={`bento-card ${styles.craftFooter}`} aria-label='小站署名'>
				<div className={styles.craftWrap}>
					<p>
						© {new Date().getFullYear()} · Crafted with <PixelHeartButton size={19} /> by{' '}
						<Link href='/about' className={styles.craftAuthor}>
							{siteContent.meta.username}
						</Link>
					</p>
				</div>
			</footer>
		</div>
	)
}

function MessageSquareHeartIcon() {
	return (
		<svg viewBox='0 0 24 24' width={16} height={16} fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' className={styles.inlineIcon} aria-hidden='true'>
			<path d='M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z' />
			<path d='M14.8 7.5a1.84 1.84 0 0 0-2.6 0l-.2.3-.3-.3a1.84 1.84 0 1 0-2.4 2.8L12 13l2.7-2.7c.9-.9.8-2.1.1-2.8z' />
		</svg>
	)
}
