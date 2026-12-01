import type { ProjectDiagram, ProjectShowcase, ProjectShot } from './project-showcases'
import { projectJourneyAdditions } from './project-capture-journeys'
import dossierGenerated from './dossier-showcases.generated.json'
import resumeDiagramData from './resume-showcase-diagrams.json'

const picture = (name: string) => `/images/projects/showcase/${name}.png`
const resumeDiagrams: Partial<Record<string, ProjectDiagram>> = resumeDiagramData
const twRepo = 'https://github.com/WRw5w/web-presentation'
const githubProfile = 'https://github.com/WRw5w'

function shot(
	id: string,
	file: string,
	title: string,
	description: string,
	source: string,
	provenance: string,
	action: string,
	result: string,
	boundary: string
): ProjectShot {
	return { id, src: picture(file), title, description, alt: `${title}：${description}`, source, provenance, capture: { action, result, boundary }, diagram: resumeDiagrams[file] }
}

const baseShowcases: Record<string, ProjectShowcase> = {
	taskwatcher: {
		type: 'product',
		headline: '让长耗时后台任务的完成与异常，能主动、结构化地交还给智能体。',
		intro:
			'本地构建或远程脚本动辄运行数分钟。TaskWatcher 探索在任务外部部署轻量 Windows 进程监听器与周期性 Heartbeat 检查，把盲目轮询转化为结构化完成回执，并对比不同多 Agent 协作拓扑。',
		summary: '探索后台进程 PID 监听、Heartbeat 双通道回执与多 Agent 协作架构权衡。',
		work: '本条目整理自本人汇报仓库 WRw5w/web-presentation 的架构探索与流程设计，重点呈现监控闭环设计与三种智能体架构对比，不将其表述为已大规模投产的完整系统。',
		technologies: [
			{ name: 'Windows Process Watch', purpose: '观察目标后台进程 PID 存活状态与退出码，在任务结束时触发后续处理。' },
			{ name: 'Heartbeat + Receipt', purpose: '结合事件推送与周期心跳核对持久状态、日志摘要与退出原因。' },
			{ name: 'Multi-Agent Topologies', purpose: '对比单 Agent、父子 Agent 委托与 Agent Team 任务看板的协作边界。' }
		],
		advantages: [
			{
				title: '外部监听替代高频空转轮询',
				benefit: '主会话不必阻塞在长耗时命令上，也无需反复发送定时查询消耗上下文。',
				mechanism: '登记后台任务 PID 与日志路径后，由外部常驻观察器检测终态并触发唤醒事件。',
				evidence: '架构卡片完整拆解登记、常驻观察与完成唤醒三步闭环。',
				shot: 'pid-watcher'
			},
			{
				title: '事件与心跳双通道兜底',
				benefit: '降低单次退出通知丢失导致的任务悬空风险，同时压缩回传给模型的无关终端刷屏。',
				mechanism: '即时退出通道与固定窗口 Heartbeat 共同维护结构化 Receipt（状态、退出码、日志尾部）。',
				evidence: '双通道设计图明确划分 Event Push、Heartbeat 与 Receipt 职责。',
				shot: 'heartbeat-receipt'
			},
			{
				title: '多智能体协作边界清晰对照',
				benefit: '根据任务耦合度选择串行、父子委托或团队看板，避免盲目堆叠智能体数量。',
				mechanism: '围绕上下文一致性、并行度与交接成本对比三种拓扑，并在标兵答辩中进行汇报展示。',
				evidence: '拓扑对比卡与 Slidev 答辩第 6 页实拍画面互相印证。',
				shot: 'agent-topologies'
			}
		],
		shots: [
			shot(
				'pid-watcher',
				'tw-pid-watcher',
				'Windows 常驻进程监听与唤醒机制',
				'拆解任务登记、PID 状态观察与终态触发唤醒的三阶段设计。',
				twRepo,
				'架构设计图 · 本地同步生成',
				'根据个人档案中已确认的 TaskWatcher 可用表述生成结构拆解图。',
				'清晰呈现 REGISTER → WATCHER → TRIGGER 闭环。',
				'属于设计与架构探索阶段示意，不代表已公开完整生产代码或性能压测指标。'
			),
			shot(
				'heartbeat-receipt',
				'tw-heartbeat-receipt',
				'事件监听与 Heartbeat 双通道回执',
				'对比即时事件推送与周期心跳巡检如何共同收敛为结构化 Receipt。',
				twRepo,
				'架构设计图 · 本地同步生成',
				'整理事件通道、Heartbeat 通道与结构化回执字段职责。',
				'明确如何避免单通道断连造成孤儿任务。',
				'机制探索记录；未宣称复杂分布式环境下的调度可靠性已完全解决。'
			),
			shot(
				'agent-topologies',
				'tw-agent-topologies',
				'单 Agent、父子委托与 Agent Team 对比',
				'从上下文隔离、并行探索与失败定位成本比较三种智能体协作模式。',
				twRepo,
				'架构设计图 · 本地同步生成',
				'归纳单 Agent、父子 Agent 与共享任务看板各自的优劣与边界。',
				'形成选型对照，不引用外部论文指标作为本人实验成果。',
				'架构对比分析，非在线运行时实测截图。'
			),
			shot(
				'slide-overview',
				'tw-slide-overview',
				'标兵答辩 Slidev 第 6 页项目探索展示',
				'在 17 页 Slidev 答辩应用中对项目与算法实践的整体可视化呈现。',
				githubProfile,
				'Slidev 实拍画面 · 本地档案同步',
				'从 personal-os/apps/slides 已渲染的项目探索页生成高清展示图。',
				'展示汇报页面中的项目结构与版式效果。',
				'答辩页面快照用于展示汇报版式，具体口径以个人档案文字为准。'
			)
		]
	},
	'personal-os': {
		type: 'product',
		headline: '一份经核验的本地个人档案，同时驱动答辩放映、极简主页与 Bento 博客。',
		intro:
			'Personal OS 将原始事实（resume/个人档案.yaml）与前端视图彻底解耦：既把 17 页《优秀学生标兵答辩》转化为可编辑图层与原件证据驱动的 Slidev 应用，也生成 Astro 极简主页与当前 Next.js Bento 博客。',
		summary: '基于 YAML 事实库与同步脚本的多端个人数字展示系统。',
		work: '独立维护 resume 个人档案与统计口径规则，并在 personal-os 下整合 Slidev 答辩、Astro 极简双页与 Next.js Bento 博客三套前端视图及自动化素材同步链路。',
		technologies: [
			{ name: 'YAML · Python Sync', purpose: '校验并提取公开档案字段，从证书/PDF/照片原件批量生成前端预览图。' },
			{ name: 'Slidev · Vue 3', purpose: '固定 960×540 画布叠加可编辑文字、成绩表、证书滑入动画与演讲者视图。' },
			{ name: 'Next.js 16 · Astro', purpose: '分别承载富交互 Bento 数字花园与 0 KB 自定义 CSS 的极简个人主页。' }
		],
		advantages: [
			{
				title: '底图视觉与可编辑文字解耦',
				benefit: '既保留原答辩 PPT 的校徽、红白构图与版式细节，又能直接在 Markdown 里改字改表。',
				mechanism: '将背景装饰导出为 WebP 底图，上层通过 Vue 坐标组件渲染可编辑文本与 HTML 成绩表。',
				evidence: '封面与学业成绩页均可在 Slidev 中实时重排并导出 PDF / PPTX。',
				shot: 'slidev-study'
			},
			{
				title: '证据直接溯源到档案原件',
				benefit: '补齐更高清证书或比赛照片后，一条同步命令即可更新网页图层，告别手工截图拼图。',
				mechanism: 'evidence.json 与 sync-resume.py 记录原件相对路径、PDF 页码和 SHA-256 校验值。',
				evidence: '国家级奖项页中 17 项独立证据图层均由 resume 原件同步生成。',
				shot: 'slidev-awards'
			},
			{
				title: '公开展示与私密材料严格隔离',
				benefit: '在公开网页展示学业排名、竞赛与志愿经历的同时，绝不泄露身份证、学号与私密证明文件。',
				mechanism: '同步脚本按白名单提取公开字段与非私密活动照片，私密目录保持本地物理隔离。',
				evidence: '社会服务页与博客相册仅引用经核验的公开活动与赛场照片。',
				shot: 'slidev-service'
			}
		],
		shots: [
			shot(
				'slidev-cover',
				'pos-slidev-cover',
				'Slidev 答辩封面页渲染效果',
				'17 页《优秀学生标兵答辩》首页，支持键盘翻页、目录跳转与演讲者视图。',
				githubProfile,
				'Slidev 应用实拍 · apps/slides',
				'从 apps/slides 渲染产物读取封面画布并生成展示快照。',
				'完整保留原稿红白礼堂视觉与清晰标题层级。',
				'本地端口 3030 运行 Slidev 时可直接在线交互放映。'
			),
			shot(
				'slidev-study',
				'pos-slidev-study',
				'学业成绩与排名图层化展示',
				'将专业学习章节还原为可编辑表格与结构化文本图层。',
				githubProfile,
				'Slidev 应用实拍 · apps/slides',
				'读取专业学习展示页图层快照。',
				'清晰呈现课内学业表现与课程结构。',
				'不同时间点的 GPA 统计口径在档案中分开登记，不混用分母。'
			),
			shot(
				'slidev-awards',
				'pos-slidev-awards',
				'独立证书原件图层与滑入动效',
				'奖学金、蓝桥杯、百度之星与码蹄杯证书拆分为独立透明图层，支持动态滑入。',
				githubProfile,
				'Slidev 应用实拍 · apps/slides',
				'通过 sync:evidence 从 resume 证书原件生成 WebP 并合成展示。',
				'每张证书拥有独立更新入口与来源记录。',
				'暂缺独立原件的个别历史图片已在来源清单中如实注明 PPT 提取。'
			),
			shot(
				'slidev-service',
				'pos-slidev-service',
				'社会服务与志愿活动档案拼贴',
				'整合政务志愿服务 104 小时、暑期三下乡与寒假宣讲的真实档案照片。',
				githubProfile,
				'Slidev 应用实拍 · apps/slides',
				'从已归档的社会实践照片集生成前景图层与淡色背景拼贴。',
				'集中呈现学生工作与志愿服务足迹。',
				'具体活动细节按档案已确认范围陈述，待补项不自行扩写。'
			)
		]
	},
	'aic-practice': {
		type: 'product',
		headline: '在同一届算法赛事里，同时切入离散组合优化与噪声标签视觉微调。',
		intro:
			'2026 全球校园人工智能算法精英大赛（AIC）实践记录：在「棒材组合订单高效锯切优化」初赛榜单列第 3 名（鱼不吃猫），在「面向噪声标签数据的细粒度图像识别鲁棒微调」初赛榜单列第 35 名（swpu_1）。',
		summary: '工业棒材组合切割求解与细粒度图像抗噪微调双赛道初赛记录。',
		work: '参与两道赛题的建模求解、远程服务器训练迭代与提交验证，并按严谨口径归档原始初赛榜单截图、参赛编号与时间戳。',
		technologies: [
			{ name: 'Python · 组合优化', purpose: '构建多规格棒材订单组合切割搜索与确定性约束校验脚本。' },
			{ name: '深度学习微调', purpose: '针对存在标注噪声的细粒度图像分类数据集进行抗噪微调实验。' },
			{ name: '远程服务器训练', purpose: '在远程算力环境运行训练任务、记录配置与验证集得分变化。' }
		],
		advantages: [
			{
				title: '离散运筹约束下的满分初赛方案',
				benefit: '兼顾定长原材余料控制与多订单规格齐套要求，通过严格合法性核验。',
				mechanism: '将启发式组合构造与确定性边界校验结合，避免尺寸越界或订单漏配。',
				evidence: '原始未裁剪榜单截图记录队名「鱼不吃猫」初赛第 3 名（100.0000 分）。',
				shot: 'cutting-rank3'
			},
			{
				title: '真实噪声数据上的视觉微调闭环',
				benefit: '把自学的深度学习训练流程落地到细粒度分类与抗标注噪声场景。',
				mechanism: '利用远程服务器迭代学习率调度与验证评估，抑制后期对错误标签的过拟合。',
				evidence: '原始榜单截图记录队名「swpu_1」初赛第 35 名（78.2433 分）。',
				shot: 'image-rank35'
			},
			{
				title: '严守初赛榜单与正式奖项边界',
				benefit: '每份公开材料都能与原始截图逐字核对，不夸大阶段成果。',
				mechanism: '档案同时保留参赛编号、提交时间、打分时间与阶段说明。',
				evidence: '双赛道总结卡明确标注「初赛榜单成绩，非决赛获奖等级」。',
				shot: 'tracks-summary'
			}
		],
		shots: [
			shot(
				'cutting-rank3',
				'aic-cutting-rank3',
				'棒材组合订单高效锯切优化 · 初赛第 3 名',
				'队名「鱼不吃猫」（编号 AIC-2026-93096493），初赛榜单得分 100.0000。',
				githubProfile,
				'原始初赛榜单截图 · 未裁剪归档',
				'从 resume/02_竞赛奖项/05_参赛成绩 读取原图并置入标准展示画布。',
				'完整保留队名、名次、分数与提交/打分时间戳。',
				'截图所示为初赛榜单成绩，不表述为决赛奖项、奖牌或最终总榜。'
			),
			shot(
				'image-rank35',
				'aic-image-rank35',
				'细粒度图像识别鲁棒微调 · 初赛第 35 名',
				'队名「swpu_1」（编号 AIC-2026-58579595），初赛榜单得分 78.2433。',
				githubProfile,
				'原始初赛榜单截图 · 未裁剪归档',
				'从 resume/02_竞赛奖项/05_参赛成绩 读取原图并置入标准展示画布。',
				'完整保留细粒度抗噪微调赛题的初赛榜单记录。',
				'截图未显示截止状态与总参赛队数，按归档原文如实展示。'
			),
			shot(
				'tracks-summary',
				'aic-tracks-summary',
				'双赛道问题特征与核验口径对照',
				'对比离散锯切优化与视觉鲁棒微调的实践重点及材料归档准则。',
				githubProfile,
				'实践总结卡 · 本地档案同步',
				'依据参赛成绩记录生成三栏结构化对比图。',
				'一目了然呈现两道赛题的目标、结果与口径边界。',
				'不从排名截图反推未公开的内部实现参数。'
			),
			shot(
				'visual-explore',
				'aic-visual-explore',
				'早期视觉生成应用探索留影',
				'答辩材料第 6 页保留的蓝发人像视觉效果实验图。',
				githubProfile,
				'答辩归档图片 · 本地档案同步',
				'同步本人补充归档的早期视觉实验原图。',
				'作为视觉方向兴趣探索的阶段画面留存。',
				'仅作答辩历史画面留档，现行正式科研简历已按偏好精简该早期条目。'
			)
		]
	},
	'algorithm-archive': {
		type: 'product',
		headline: '从军训草地上的 C 语言书出发，在个人赛与五小时团队赛里持续打磨。',
		intro:
			'汇总 2025—2026 学年 Python 与 C/C++ 程序设计竞赛历程：涵盖蓝桥杯全国总决赛一等奖、百度之星决赛金奖、码蹄杯国赛金奖，以及 ICPC 贵州/重庆省赛银奖、沈阳/秦皇岛/桂林铜奖。',
		summary: '大一学年全国与区域程序设计竞赛原件预览及赛场纪实。',
		work: '以个人参赛者及三人队伍核心成员身份完成算法建模、代码实现与赛场调试，并整理 200 页算法入门讲义组织同学共同训练。',
		technologies: [
			{ name: 'C / C++', purpose: '主力应对 ICPC / CCPC 团队赛、码蹄杯与百度之星中的高频算法与图论数论题。' },
			{ name: 'Python', purpose: '参加蓝桥杯 Python 大学 B 组省赛与全国总决赛并获全国一等奖。' },
			{ name: '结构化归档', purpose: '区分国赛、省赛、邀请赛与集训营阶段证书，杜绝同一奖项重复计数。' }
		],
		advantages: [
			{
				title: '个人赛三项国家级核心奖项支撑',
				benefit: '在限时单人赛制下检验读题转化速度、边界处理与基础算法稳定性。',
				mechanism: '同步推进 Python 与 C/C++ 双语言训练，覆盖搜索、动态规划、数据结构与数学专题。',
				evidence: '蓝桥杯国一、百度之星决赛金奖与码蹄杯国赛金奖三张学生证书原件并列可查。',
				shot: 'national-certs'
			},
			{
				title: '多站 ICPC / CCPC 五小时团队实战',
				benefit: '锻炼三人一机条件下的开题分工、中档题攻坚与高压静态查错能力。',
				mechanism: '走过秦皇岛、重庆、沈阳、桂林与贵州多站赛场，持续复盘罚时控制与配合节奏。',
				evidence: 'ICPC 贵州省赛银奖（第 10 名）、重庆省赛银奖与沈阳邀请赛铜奖证书原件预览。',
				shot: 'icpc-certs'
			},
			{
				title: '赛场现场照片与证书相互印证',
				benefit: '不仅留下纸面结果，也把真实的团队作战与颁奖时刻保存在个人数字花园里。',
				mechanism: '将赛场颁奖屏幕与团队合影同步纳入项目画廊与散落相册。',
				evidence: '贵州省赛颁奖屏幕与秦皇岛全国邀请赛团队获奖合影实拍。',
				shot: 'guizhou-scene'
			}
		],
		shots: [
			shot(
				'national-certs',
				'algo-national-certs',
				'蓝桥杯国一 · 百度之星国金 · 码蹄杯国金证书预览',
				'2026 年 6 月至 8 月取得的三项全国总决赛 / 国赛赛道核心个人奖项证书。',
				githubProfile,
				'学生证书原件预览 · 本地档案同步',
				'从 apps/slides 已核验的证书 WebP 原件预览合成三联高清图。',
				'集中呈现三项国家级程序设计竞赛个人证书。',
				'同一赛事的省赛与初赛证书在档案中单独登记，不与决赛奖项混算。'
			),
			shot(
				'icpc-certs',
				'algo-icpc-certs',
				'ICPC 贵州银奖 · 重庆银奖 · 沈阳邀请赛铜奖证书预览',
				'2026 年多站 ICPC 国际大学生程序设计竞赛省赛与全国邀请赛获奖证书。',
				githubProfile,
				'PDF 证书原件渲染 · 本地档案同步',
				'从个人/团队官方 PDF 证书第 1 页生成高清预览。',
				'清晰记录总榜名次与获奖等级（同一奖项的个人与团队证书不重复计奖）。',
				'学校认定级别以正式评优公告为准，不因目录分类自行升级。'
			),
			shot(
				'guizhou-scene',
				'algo-guizhou-scene',
				'2026—2027 ICPC 贵州省赛颁奖大屏现场',
				'省赛银奖（总榜第 10 名）赛场颁奖大屏实拍照片。',
				githubProfile,
				'赛场实拍原图 · resume 归档',
				'从 resume 获奖照片目录读取颁奖现场原图。',
				'定格贵州省赛现场榜单与颁奖瞬间。',
				'队友个人材料不属于本人档案范围，此处仅展示公共颁奖屏幕画面。'
			),
			shot(
				'qinhuangdao-team',
				'algo-qinhuangdao-team',
				'2026 CCPC 全国邀请赛（秦皇岛）获奖合影',
				'团队铜奖赛场奖牌与合影留念。',
				githubProfile,
				'赛场实拍原图 · resume 归档',
				'从 resume 国奖照片目录读取秦皇岛赛场合影。',
				'记录首次远赴秦皇岛参加全国邀请赛的团队实战经历。',
				'已与答辩 PPT 提取件核对为同一赛事奖项，不重复计数。'
			)
		]
	}
}

const generatedShowcases = (dossierGenerated.showcases ?? {}) as Record<string, ProjectShowcase>

export const workingProjectShowcases: Record<string, ProjectShowcase> = {
	...generatedShowcases,
	...Object.fromEntries(
		Object.entries(baseShowcases).map(([slug, showcase]) => [slug, projectJourneyAdditions[slug] ? { ...showcase, journeys: projectJourneyAdditions[slug] } : showcase])
	)
}
