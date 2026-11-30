'use client'

import './guestbook.css'

import { useEffect, useState, type FormEvent } from 'react'
import { ArrowUpRight, Mail, MessageSquarePlus } from 'lucide-react'
import { CARD_HOVER, CHIME, HEARTBEAT, play } from '@/lib/sound'
import siteContent from '@/config/site-content.json'

const contactEmail = siteContent.socialButtons.find(button => button.type === 'email')?.value

type GuestbookNote = {
	id: string
	author: string
	tag: string
	date: string
	message: string
	likes: number
	liked?: boolean
	tilt: number
	reply?: { from: string; text: string }
}

const STORAGE_KEY = 'wrw5w:guestbook:v1'

const SEED_NOTES: GuestbookNote[] = [
	{
		id: 'seed-zenbot',
		author: 'Zenbot',
		tag: '小站袖珍向导',
		date: '2026-11-27',
		message: '报到！我已经入住张程晰的 Personal OS 博客啦～首页可以 360° 拖动旋转我，页面底部也能随时点我导览项目、竞赛与 Slidev 答辩！',
		likes: 18,
		tilt: -0.6,
		reply: { from: '张程晰', text: '欢迎就位！档案、相册和答辩入口都已经接好啦。' }
	},
	{
		id: 'seed-personal-os',
		author: 'Archive Visitor',
		tag: 'Personal OS 访客',
		date: '2026-11-25',
		message: '用一份本地 YAML 个人档案同时驱动 17 页 Slidev 答辩、Astro 极简主页和这套 Bento 博客，数据口径和隐私隔离做得好干净。',
		likes: 12,
		tilt: 0.55,
		reply: { from: '张程晰', text: '谢谢！后续证书和项目记录更新也都能一键同步过来。' }
	},
	{
		id: 'seed-algo',
		author: 'ICPC Teammate',
		tag: '算法竞赛队友',
		date: '2026-11-18',
		message: '在相册里翻到了秦皇岛邀请赛和贵州省赛的照片，还有军训操场上那本 C 语言书，Glass 和 Neon 主题切起来太酷了！',
		likes: 15,
		tilt: 0.45
	},
	{
		id: 'seed-agent',
		author: 'Agent Builder',
		tag: '智能体同好',
		date: '2026-11-10',
		message: 'TaskWatcher 里把后台进程监听与 Heartbeat 双通道回执结合起来的思路很实用，期待后续守护脚本闭环！',
		likes: 9,
		tilt: -0.45
	}
]

function isValidGuestbookNote(value: unknown): value is GuestbookNote {
	if (!value || typeof value !== 'object') return false
	const item = value as Record<string, unknown>
	if (typeof item.id !== 'string' || !item.id.trim()) return false
	if (typeof item.author !== 'string' || !item.author.trim()) return false
	if (typeof item.tag !== 'string' || typeof item.date !== 'string' || typeof item.message !== 'string') return false
	if (typeof item.likes !== 'number' || !Number.isFinite(item.likes) || typeof item.tilt !== 'number' || !Number.isFinite(item.tilt)) return false
	if (item.reply !== undefined) {
		if (!item.reply || typeof item.reply !== 'object') return false
		const reply = item.reply as Record<string, unknown>
		if (typeof reply.from !== 'string' || typeof reply.text !== 'string') return false
	}
	return true
}

function loadSavedNotes(): GuestbookNote[] {
	if (typeof window === 'undefined') return SEED_NOTES
	try {
		const raw = localStorage.getItem(STORAGE_KEY)
		if (!raw) return SEED_NOTES
		const parsed = JSON.parse(raw)
		if (!Array.isArray(parsed)) return SEED_NOTES
		const valid = parsed.filter(isValidGuestbookNote)
		return valid.length > 0 ? valid : SEED_NOTES
	} catch {
		return SEED_NOTES
	}
}

export default function GuestbookPage() {
	const [notes, setNotes] = useState<GuestbookNote[]>(SEED_NOTES)
	const [author, setAuthor] = useState('')
	const [message, setMessage] = useState('')
	const [saveError, setSaveError] = useState<string | null>(null)

	useEffect(() => {
		setNotes(loadSavedNotes())
	}, [])

	const persist = (next: GuestbookNote[]): boolean => {
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
			setNotes(next)
			setSaveError(null)
			return true
		} catch {
			setSaveError('当前浏览器禁用或写满了本地存储，便签未能保存，草稿已保留。')
			return false
		}
	}

	const handleSubmit = (event: FormEvent) => {
		event.preventDefault()
		const cleanText = message.trim()
		if (!cleanText) return
		const cleanAuthor = author.trim() || '路过的访客'
		const today = new Date()
			.toLocaleDateString('zh-CN', {
				year: 'numeric',
				month: '2-digit',
				day: '2-digit',
				timeZone: 'Asia/Shanghai'
			})
			.replace(/\//g, '-')
		const nextNote: GuestbookNote = {
			id: `local-${Date.now()}`,
			author: cleanAuthor.slice(0, 24),
			tag: '本地便签',
			date: today,
			message: cleanText.slice(0, 280),
			likes: 1,
			liked: true,
			tilt: Number(((Math.random() - 0.5) * 1.2).toFixed(2))
		}
		if (persist([nextNote, ...notes])) {
			play(CHIME)
			setMessage('')
		}
	}

	const toggleLike = (id: string) => {
		play(HEARTBEAT)
		const next = notes.map(item => {
			if (item.id !== id) return item
			const liked = !item.liked
			return {
				...item,
				liked,
				likes: Math.max(0, item.likes + (liked ? 1 : -1))
			}
		})
		persist(next)
	}

	return (
		<div className='guestbook-page'>
			<section data-ui-surface='hero' className='bento-card guestbook-hero'>
				<div>
					<span className='guestbook-kicker'>GUESTBOOK · 访客留言墙</span>
					<h1>留下一张小站便签</h1>
					<p>逛到这里不妨打个招呼、聊聊项目想法，或者点亮卡片上的像素红心。本地便签保存在你的浏览器中。也欢迎通过 GitHub{contactEmail && ' 或邮件'}联系我。</p>
				</div>
				<div className='guestbook-hero-links'>
					<a href='https://github.com/WRw5w' target='_blank' rel='noreferrer' className='guestbook-ext-btn'>
						GitHub 主页 <ArrowUpRight size={14} />
					</a>
					{contactEmail && (
						<a href={`mailto:${contactEmail}`} className='guestbook-ext-btn'>
							<Mail size={14} /> 写封邮件
						</a>
					)}
				</div>
			</section>

			<section data-ui-surface='panel' className='bento-card guestbook-composer' aria-label='写下新便签'>
				<form className='guestbook-form' onSubmit={handleSubmit}>
					<div className='guestbook-form-row'>
						<input
							type='text'
							className='guestbook-input'
							placeholder='你的称呼（选填）'
							maxLength={24}
							value={author}
							onChange={e => setAuthor(e.target.value)}
						/>
					</div>
					<textarea
						className='guestbook-textarea'
						placeholder='写下一句招呼、读后感或给 Zenbot 的留言（最多 280 字）…'
						maxLength={280}
						value={message}
						onChange={e => setMessage(e.target.value)}
					/>
					<div className='guestbook-submit-row'>
						<span className='guestbook-hint'>贴出后将立即展示在下方 Bento 便签墙（支持随时点赞互动）</span>
						<button type='submit' className='guestbook-submit' disabled={!message.trim()}>
							<MessageSquarePlus size={15} />
							<span>贴上便签</span>
						</button>
					</div>
					{saveError && (
						<p className='feature-error' role='alert'>
							{saveError}
						</p>
					)}
				</form>
			</section>

			<section className='guestbook-grid' aria-label='留言列表'>
				{notes.map(note => (
					<article
						key={note.id}
						data-ui-surface='panel'
						className='bento-card card--ns guestbook-entry'
						style={{ '--entry-tilt': `${note.tilt}deg` } as React.CSSProperties}
						onMouseEnter={() => play(CARD_HOVER)}>
						<header className='guestbook-entry-head'>
							<div className='guestbook-author'>
								<span className='guestbook-badge' aria-hidden='true'>
									{note.author.slice(0, 1).toUpperCase()}
								</span>
								<div>
									<strong>{note.author}</strong>
									<span>
										{note.tag} · {note.date}
									</span>
								</div>
							</div>
							<button
								type='button'
								className={'guestbook-like' + (note.liked ? ' is-liked' : '')}
								aria-pressed={Boolean(note.liked)}
								aria-label={`为 ${note.author} 的留言点红心`}
								onClick={() => toggleLike(note.id)}>
								<svg width='14' height='12' viewBox='0 0 7 6' shapeRendering='crispEdges' aria-hidden='true'>
									<rect x='1' y='0' width='2' height='1' fill='currentColor' />
									<rect x='4' y='0' width='2' height='1' fill='currentColor' />
									<rect x='0' y='1' width='7' height='1' fill='currentColor' />
									<rect x='0' y='2' width='7' height='1' fill='currentColor' />
									<rect x='1' y='3' width='5' height='1' fill='currentColor' />
									<rect x='2' y='4' width='3' height='1' fill='currentColor' />
									<rect x='3' y='5' width='1' height='1' fill='currentColor' />
								</svg>
								<span>{note.likes}</span>
							</button>
						</header>

						<p className='guestbook-message'>{note.message}</p>

						{note.reply && (
							<div className='guestbook-replies'>
								<div className='guestbook-reply'>
									<strong>{note.reply.from}</strong>
									<span>{note.reply.text}</span>
								</div>
							</div>
						)}
					</article>
				))}
			</section>
		</div>
	)
}
