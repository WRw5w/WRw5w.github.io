import articleIndex from '../../../public/blogs/index.json'
import projectIndex from '../../app/projects/list.json'
import dossierGenerated from '../../content/dossier-showcases.generated.json'
import siteContent from '../../config/site-content.json'

const contactEmail = siteContent.socialButtons.find(button => button.type === 'email')?.value

export type ZenbotGuideMotion = 'wave' | 'happyNod' | 'shyPeek' | 'spin' | 'hop' | 'dance'

export type GuideChoice = {
	id: string
	label: string
	text: string
	links?: { href: string; label: string }[]
	motion?: ZenbotGuideMotion
}

export type PageGuide = {
	title: string
	greeting: string
	choices: GuideChoice[]
}

const contact: GuideChoice = {
	id: 'contact',
	label: '怎么联系博主？',
	text: '欢迎交流智能体工程、算法竞赛或者科研机会。关于页有 GitHub 和其他公开入口。',
	links: [
		...(contactEmail ? [{ href: `mailto:${contactEmail}`, label: '写封邮件' }] : []),
		{ href: '/about', label: '关于与联系方式' }
	],
	motion: 'wave'
}

const guides: Record<string, PageGuide> = {
	home: {
		title: '你好，我是 Zenbot',
		greeting: '嗨！我是小站向导 Zenbot。这里连接着张程晰的 Personal OS 档案、项目探索、竞赛记录与 Slidev 答辩，想先看哪一块？',
		choices: [
			{
				id: 'owner',
				label: '认识一下张程晰',
				text: '张程晰是西南石油大学物联网工程 2025 级本科生（GPA 排名专业第 1 名，综测专业第 1 名），平时主要探索智能体系统架构，也打 Python 与 C/C++ 算法竞赛。',
				links: [{ href: '/about', label: '查看完整介绍' }],
				motion: 'wave'
			},
			{
				id: 'work',
				label: '想看看项目与竞赛归档',
				text: '项目页收录了 TaskWatcher 智能体监控探索、Personal OS 多端档案系统、AIC 双赛道初赛记录以及蓝桥杯/百度之星/码蹄杯/ICPC 竞赛归档。',
				links: [{ href: '/projects', label: '去看项目与竞赛' }],
				motion: 'happyNod'
			},
			{
				id: 'learning',
				label: '最近在学什么、写什么？',
				text: '课余系统学习了 D2L《动手学深度学习》与 JYY 操作系统课，也在整理智能体架构与大一竞赛复盘笔记。',
				links: [{ href: '/blog', label: '翻翻复盘文章' }],
				motion: 'hop'
			},
			{
				id: 'style',
				label: '怎么切换玻璃/霓虹/纸张风格？',
				text: '点右下角画笔图标或首页右下卡片，就能切换深浅色、Glass、Neon、Paper、Sharp 五种材质与 6 种强调色，还带实时合成音效！',
				links: [{ href: '/guestbook', label: '去留言板踩踩' }],
				motion: 'spin'
			},
			contact
		]
	},
	guestbook: {
		title: '欢迎来留言板',
		greeting: '逛到这里啦！留下一句招呼、点亮一颗像素红心，或者看看访客便签吧。',
		choices: [
			{
				id: 'leave-note',
				label: '怎么在这里留言？',
				text: '在上方输入框填上称呼和想说的话就能直接在本地便签墙贴出卡片；如果想长期交流，也可以通过 GitHub 或邮件联系博主。',
				motion: 'wave'
			},
			{
				id: 'heart-sound',
				label: '点红心为什么会有声音？',
				text: '这是用浏览器 Web Audio 实时合成的 80Hz 双重低频心跳声！右下角的喇叭按钮可以随时开关全站音效。',
				motion: 'hop'
			},
			contact
		]
	},
	blog: {
		title: '翻翻复盘笔记',
		greeting: '这里收纳着智能体工程、算法竞赛复盘与公开课学习札记。想按分类看，还是直接搜索？',
		choices: [
			{
				id: 'find',
				label: '怎么快速搜索文章？',
				text: '点面板里的搜索入口，或直接按 Ctrl + K（Mac 按 Command + K），就能按标题、标签或摘要检索全站内容。',
				motion: 'happyNod'
			},
			{
				id: 'topics',
				label: '有哪些分类主题？',
				text: '目前分为「智能体与工程」「算法与竞赛」「学习与成长」三类，支持按年/月/分类切换折叠视图。',
				links: [{ href: '/blog', label: '浏览归档' }],
				motion: 'wave'
			},
			{
				id: 'practice',
				label: '想结合项目一起读',
				text: 'TaskWatcher、Personal OS、AIC 实践与竞赛归档详情页下方都关联了对应的复盘文章。',
				links: [
					{ href: '/projects/taskwatcher#project-articles', label: 'TaskWatcher 系列' },
					{ href: '/projects/personal-os#project-articles', label: 'Personal OS 设计' }
				]
			}
		]
	},
	article: {
		title: '陪你读一会儿',
		greeting: '正文可以直接阅读，想找其他笔记或跳去项目页时，随时按 Ctrl + K。',
		choices: [
			{ id: 'outline', label: '文章目录在哪里？', text: '正文下方的“文章信息与互动”里可以展开文章章节目录。' },
			{ id: 'search', label: '想找另一篇文章', text: '点上方的搜索入口或按 Ctrl + K，输入关键词即可跳转。' },
			{ id: 'rest', label: '歇一小会儿', text: '好呀，也可以去 STW 转转像素地球，或者去相册看看赛场照片。', links: [{ href: '/stw', label: 'Stop the World' }], motion: 'shyPeek' }
		]
	},
	project: {
		title: '聊聊这个项目',
		greeting: '到项目详情页啦。架构示意、赛场原件预览、交互流程演示和复盘文章都在下面。',
		choices: [
			{
				id: 'evidence',
				label: '展示图的边界是什么？',
				text: '每张展示图都附有来源与边界说明：严格区分初赛榜单截图与正式获奖证书，也区分架构探索设计与完整生产系统。'
			},
			{
				id: 'others',
				label: '再看看其他条目',
				text: '回到项目页可以浏览全部四个主题：TaskWatcher、Personal OS、AIC 实践与程序设计竞赛归档。',
				links: [{ href: '/projects', label: '全部项目' }]
			},
			contact
		]
	},
	stw: {
		title: 'STW · Stop the World',
		greeting: '刷题和写代码累了的话，停一会儿转转这个像素地球吧。',
		choices: [
			{ id: 'rotate', label: '怎么旋转地球？', text: '按住地球拖动即可旋转，松开后继续缓慢自转；鼠标悬停在地球上会暂停自转。' },
			{ id: 'zoom', label: '怎么缩放？', text: '在地球上滚动滚轮，或触屏使用双指捏合即可缩放。' },
			{ id: 'country', label: '可以看国家名称吗？', text: '把鼠标移到陆地区域上，会显示对应的国家或地区名称。' }
		]
	},
	share: {
		title: '逛逛工具箱',
		greeting: '这里放着日常整理配图与开发时顺手好用的小工具。',
		choices: [
			{ id: 'pictures', label: '有哪些图片工具？', text: '站内自带 WebP 转换压缩工具，卡片区也收着 remove.bg 抠图与高清壁纸库。', links: [{ href: '/image-toolbox', label: '打开 WebP 工具' }] },
			{ id: 'filter', label: '工具多了怎么找？', text: '可以用页面搜索框输入名称，或点击标签筛选对应工具卡片。' }
		]
	},
	bloggers: {
		title: '常翻的学习站点',
		greeting: '这里收着张程晰课余常翻的公开课、算法知识库与参考博客。',
		choices: [
			{ id: 'courses', label: '平时常看哪些公开课？', text: '主要是 JYY 的南京大学操作系统公开课与 D2L《动手学深度学习》，还有查算法专题用的 OI Wiki。' },
			{ id: 'zenbot', label: 'Bento 风格来自哪里？', text: '本站界面与 Zenbot 交互改编自 17hwliao-blog 与 astro-bento-portfolio，卡片里也保留了邻站链接。', motion: 'wave' }
		]
	},
	pictures: {
		title: '翻看赛场与日常相册',
		greeting: '这里的 10 张照片全部同步自本地个人档案：有军训操场上的 C 语言书、秦皇岛与贵州赛场，也有三下乡和政务志愿日常。',
		choices: [
			{ id: 'scatter', label: '散落照片怎么玩？', text: '可以直接拖动桌面上的拍立得照片调整位置，点击任意一张即可转正放大并查看背后的记录文字。', motion: 'happyNod' },
			{ id: 'stories', label: '有按主题整理的故事集吗？', text: '有的！分成「代码与赛场」「走出校园的实践」「机房与班级日常」三章，支持键盘左右键翻页。', motion: 'wave' },
			{ id: 'company', label: '陪我安静看会儿照片', text: '好呀，每一张都是大一这一年真实留下的脚印。', motion: 'shyPeek' }
		]
	},
	about: {
		title: '认识张程晰',
		greeting: '这里整理了张程晰的学业排名、主要竞赛奖项、自主学习经历与联系方式。',
		choices: [
			{
				id: 'skills',
				label: '他的主要方向是什么？',
				text: '课内就读物联网工程（GPA 排名专业第 1 名），课余一边用 Python / C++ 打算法竞赛，一边探索智能体监控架构与深度学习实践。'
			},
			{
				id: 'projects',
				label: '去哪里看证书预览与项目？',
				text: '项目页展示了国赛/省赛证书预览、AIC 初赛榜单截图、Slidev 答辩页面与 TaskWatcher 架构拆解。',
				links: [{ href: '/projects', label: '查看项目与竞赛' }]
			},
			contact
		]
	},
	'image-toolbox': {
		title: '处理一点图片',
		greeting: '这里可以把本地图片转成轻量的 WebP 格式，归档素材时很顺手。',
		choices: [
			{ id: 'convert', label: '怎么开始转换？', text: '点击或拖入图片，调整质量与最大宽度后点击转换即可下载，全部在浏览器本地完成。' },
			{ id: 'home', label: '回首页继续逛', text: '随时可以回 Bento 首页看看其他卡片。', links: [{ href: '/', label: '回首页' }] }
		]
	},
	clock: {
		title: '留一点专注时间',
		greeting: '刷题或者读论文之前，可以用秒表或倒计时给自己定个小目标。',
		choices: [
			{ id: 'stopwatch', label: '想看看一道题做了多久', text: '切到秒表模式点开始即可计时，模拟赛训练时很实用。' },
			{ id: 'encourage', label: '给我一点鼓励', text: '先把眼前这道题的边界条件推清楚，一步一步来，我陪着你！', motion: 'wave' }
		]
	},
	svgs: {
		title: '翻翻小图标',
		greeting: '这里是站内收录的 SVG 图标集合，支持按名称实时筛选。',
		choices: [
			{ id: 'filter', label: '怎么找某个图标？', text: '在顶部筛选框输入英文或中文关键词即可过滤预览。' },
			{ id: 'home', label: '回去继续逛', text: '回首页看看 Bento 面板与最近的复盘记录吧。', links: [{ href: '/', label: '回首页' }] }
		]
	},
	other: {
		title: '小站的一角',
		greeting: '逛到一个小角落啦。想回首页，还是翻翻文章？',
		choices: [
			{ id: 'home', label: '回首页看看', text: '首页留着 Bento 概览面板、项目画廊轮播与 GitHub 贡献日历。', links: [{ href: '/', label: '回到首页' }], motion: 'wave' },
			{ id: 'notes', label: '找篇笔记读读', text: '文章归档按分类和时间整理了所有复盘记录。', links: [{ href: '/blog', label: '文章归档' }] },
			contact
		]
	}
}

const generatedProjectGuides: Record<string, PageGuide> = Object.fromEntries(
	Object.entries(dossierGenerated.zenbotGuides ?? {}).map(([slug, raw]) => [
		slug,
		{
			title: raw.title,
			greeting: raw.greeting,
			choices: [
				...raw.choices.map(choice => ({
					id: choice.id,
					label: choice.label,
					text: choice.text,
					motion: 'happyNod' as ZenbotGuideMotion
				})),
				contact
			]
		}
	])
)

const projectGuides: Record<string, PageGuide> = {
	...generatedProjectGuides,
	taskwatcher: {
		title: '聊聊 TaskWatcher',
		greeting: '这里是 TaskWatcher 智能体任务监控与架构探索记录。',
		choices: [
			{
				id: 'purpose',
				label: 'TaskWatcher 探索什么问题？',
				text: '围绕长耗时后台任务设计 Windows 常驻 PID 监听与 Heartbeat 双通道巡检，在任务退出后生成结构化回执唤醒 Agent，并对三种多智能体拓扑做了对比。'
			},
			{
				id: 'implementation',
				label: '有配套的设计文章吗？',
				text: '有两篇系列笔记，分别拆解双通道回执设计与多智能体协作拓扑权衡。',
				links: [{ href: '/projects/taskwatcher#project-articles', label: '阅读系列探索笔记' }]
			},
			{ id: 'boundary', label: '目前的工程阶段是？', text: '当前属于基于汇报仓库的设计与架构探索记录，页面如实标注了边界，不夸大为已投产的完整系统。', motion: 'happyNod' },
			contact
		]
	},
	'personal-os': {
		title: '聊聊 Personal OS',
		greeting: '这就是驱动当前博客、Astro 极简主页与 17 页 Slidev 答辩的数字档案系统！',
		choices: [
			{ id: 'purpose', label: '它是怎么运作的？', text: '以 resume/个人档案.yaml 为唯一事实源，通过同步脚本过滤私密字段并生成证书、照片与快照，供给三套前端应用。' },
			{
				id: 'zenbot',
				label: 'Zenbot 在这里扮演什么角色？',
				text: '我 Zenbot 保留了完整的 18 部件 3D 摆件和页面导览能力，专门帮访客快速找到张程晰的项目、竞赛证书和 Slidev 答辩入口！',
				motion: 'wave'
			},
			{
				id: 'articles',
				label: '想看系统架构拆解',
				text: '下方关联了 Personal OS 的完整架构记录文章。',
				links: [{ href: '/projects/personal-os#project-articles', label: '阅读架构笔记' }]
			},
			contact
		]
	},
	'aic-practice': {
		title: '聊聊 AIC 算法竞赛实践',
		greeting: '这里归档了 2026 全球校园人工智能算法精英大赛两条赛道的初赛记录。',
		choices: [
			{ id: 'ranks', label: '取得了怎样的初赛记录？', text: '在「棒材组合订单高效锯切优化」初赛榜单列第 3 名（鱼不吃猫，100.0000 分），在「细粒度图像识别鲁棒微调」初赛榜单列第 35 名（swpu_1，78.2433 分）。' },
			{ id: 'boundary', label: '材料口径有什么讲究？', text: '档案严格区分初赛榜单截图名次与决赛正式奖项，保留原始未裁剪截图与参赛编号供核对。', motion: 'happyNod' },
			contact
		]
	},
	'algorithm-archive': {
		title: '聊聊程序设计竞赛归档',
		greeting: '这里收录了 2025—2026 学年的程序设计竞赛奖状。点奖状可以放大查看。',
		choices: [
			{ id: 'national', label: '有哪些核心国家级奖项？', text: '包含第十七届蓝桥杯 Python 大学 B 组全国一等奖、第 22 届百度之星决赛人才专项赛道金奖，以及第八届码蹄杯本科院校赛道国赛金奖。' },
			{ id: 'icpc', label: '团队赛战绩如何？', text: '获 ICPC 贵州省赛银奖（总榜第 10 名）、ICPC 重庆省赛银奖，以及 ICPC 沈阳、CCPC 秦皇岛、中国—东盟桂林三站铜奖。', motion: 'happyNod' },
			contact
		]
	}
}

const publishedArticles = new Map(
	(articleIndex as { slug: string; title: string; hidden?: boolean }[])
		.filter(article => !article.hidden && /^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(article.slug))
		.map(article => [article.slug, article.title])
)
const publicProjects = new Map(projectIndex.map(project => [project.slug, project.name]))
const pageTitles: Record<string, string> = {
	'/': '首页',
	'/guestbook': '留言板',
	'/blog': '文章归档',
	'/projects': '项目与竞赛',
	'/stw': 'STW · Stop the World',
	'/share': '分享工具',
	'/bloggers': '收藏的站点',
	'/pictures': '日常与赛场相册',
	'/pictures/stories': '照片故事集',
	'/about': '关于 张程晰',
	'/image-toolbox': '图片工具箱',
	'/clock': '秒表与倒计时',
	'/svgs': 'SVG 图标'
}

/** Only exact public routes supply context. Query strings and client titles never establish facts. */
export function resolvePageContext(pathname: string): { path: string; title: string } | null {
	if (typeof pathname !== 'string' || pathname.length > 256 || !/^\/(?!\/)/.test(pathname) || /[\\?#%\u0000-\u0020]|\.\./.test(pathname)) return null
	const path = pathname.replace(/\/+$/, '') || '/'
	if (Object.hasOwn(pageTitles, path)) return { path, title: pageTitles[path] }
	const article = /^\/blog\/([a-zA-Z0-9][a-zA-Z0-9_-]*)$/.exec(path)
	if (article && publishedArticles.has(article[1])) return { path, title: publishedArticles.get(article[1])! }
	const project = /^\/projects\/([a-zA-Z0-9][a-zA-Z0-9_-]*)$/.exec(path)
	if (project && publicProjects.has(project[1])) return { path, title: publicProjects.get(project[1])! }
	return null
}

export function pageGuide(pathname: string): PageGuide {
	const context = resolvePageContext(pathname)
	if (!context) return guides.other
	const path = context.path
	if (path === '/') return guides.home
	if (path.startsWith('/blog/')) return guides.article
	if (path.startsWith('/projects/')) return projectGuides[path.slice('/projects/'.length)] ?? guides.project
	if (path === '/pictures/stories') return guides.pictures
	const section = path.slice(1)
	return Object.hasOwn(guides, section) ? guides[section] : guides.other
}
