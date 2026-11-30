'use client'

import { useEffect, useState } from 'react'
import {
	Activity,
	ArrowDown,
	Award,
	Check,
	CheckCheck,
	Cpu,
	Database,
	FileCheck2,
	FileText,
	GitBranch,
	Layers,
	Pause,
	Play,
	Presentation,
	Radio,
	RotateCcw,
	Send,
	ShieldCheck,
	SkipForward,
	Sparkles,
	Terminal,
	Wrench,
	type LucideIcon
} from 'lucide-react'
import dossierGenerated from '@/content/dossier-showcases.generated.json'

type Step = { label: string; detail: string; output: string; icon: LucideIcon }
type Demo = { title: string; subtitle: string; accent: string; steps: Step[] }

const iconLookup: Record<string, LucideIcon> = {
	Activity,
	Award,
	CheckCheck,
	Cpu,
	Database,
	FileCheck2,
	FileText,
	GitBranch,
	Layers,
	Presentation,
	Radio,
	Send,
	ShieldCheck,
	Sparkles,
	Terminal,
	Wrench
}

const generatedDemos: Record<string, Demo> = Object.fromEntries(
	Object.entries(dossierGenerated.demos ?? {}).map(([slug, raw]) => [
		slug,
		{
			title: raw.title,
			subtitle: raw.subtitle,
			accent: raw.accent,
			steps: raw.steps.map(item => ({
				label: item.label,
				detail: item.detail,
				output: item.output,
				icon: iconLookup[item.icon] ?? Terminal
			}))
		}
	])
)

const demos: Record<string, Demo> = {
	...generatedDemos,
	taskwatcher: {
		title: '从后台长耗时进程，到一次干净的结构化回执',
		subtitle: 'Register → Watch PID → Heartbeat → Receipt → Agent Wakeup',
		accent: '#e05b6b',
		steps: [
			{
				label: '任务登记',
				detail: '记录后台任务的进程 PID、启动命令、工作目录与日志落盘路径，释放主会话。',
				output: 'registry.record({ taskId, pid, logPath, startedAt })',
				icon: Terminal
			},
			{
				label: '常驻监听',
				detail: 'Windows 外部观察器跟踪目标 PID 生命周期，捕获退出瞬间与返回码。',
				output: 'watcher.observe(pid) → exit_code: 0',
				icon: Radio
			},
			{
				label: '心跳巡检',
				detail: '周期性 Heartbeat 扫描未结项任务表与日志时间戳，兜底防止单次事件漏报。',
				output: 'heartbeat.verify(activeTasks) → consistent',
				icon: Activity
			},
			{
				label: '结构化回执',
				detail: '提炼退出状态、耗时与日志尾部摘要写入 Receipt，避免千行刷屏涌入上下文。',
				output: 'receipt.write({ status: "done", summary, logTail })',
				icon: FileCheck2
			},
			{
				label: '唤醒交接',
				detail: '通知单 Agent 或团队看板消费回执，进入下一轮验证或汇报。',
				output: 'agent.resume(receipt) → next_turn',
				icon: Sparkles
			}
		]
	},
	'personal-os': {
		title: '一份 YAML 个人档案，如何同步到三套前端视图',
		subtitle: 'Resume YAML → Boundary Filter → Asset Sync → Multi-App Render',
		accent: '#38bdf8',
		steps: [
			{
				label: '读取事实库',
				detail: '解析同级 resume/个人档案.yaml，保留每项成绩与奖项的统计口径和出处。',
				output: 'yaml.load("resume/个人档案.yaml")',
				icon: Database
			},
			{
				label: '隐私与边界过滤',
				detail: '严格排除学号、电话与私密材料目录，仅提取公开字段与已核验照片。',
				output: 'filterPublicProfile() → resume-snapshot.json',
				icon: ShieldCheck
			},
			{
				label: '原件图层同步',
				detail: '从证书 JPG / PDF 与赛场照片自动生成 WebP 与 1440×900 展示快照并校验哈希。',
				output: 'sync-resume.py → 19 awards · 10 photos · 16 PNGs',
				icon: Layers
			},
			{
				label: 'Slidev 答辩渲染',
				detail: '在 960×540 等比画布上叠加可编辑文字、成绩表与证书滑入动画。',
				output: 'apps/slides → localhost:3030 (PDF / PPTX ready)',
				icon: Presentation
			},
			{
				label: 'Bento 与极简主页',
				detail: '同一份快照同时供给 Astro 双版本极简页与 Next.js Bento 数字花园。',
				output: 'apps/website (:4321) + apps/blog (:2025)',
				icon: CheckCheck
			}
		]
	},
	'aic-practice': {
		title: '离散锯切优化与噪声标签视觉微调的双线迭代',
		subtitle: 'Problem Modeling → Solver / Finetune → Validation → Archive',
		accent: '#a855f7',
		steps: [
			{
				label: '赛题拆解',
				detail: '分别面向棒材多订单组合切割约束与细粒度图像标注噪声干扰建立基线。',
				output: 'tracks: [cutting_stock_opt, noisy_finegrained_cv]',
				icon: GitBranch
			},
			{
				label: '组合搜索求解',
				detail: '构造高利用率切割模式并运行确定性合法性核验，确保原材上界与订单数量守恒。',
				output: 'cutting.verify(plan) → valid · score 100.0000',
				icon: Cpu
			},
			{
				label: '远程抗噪微调',
				detail: '依托远程服务器运行视觉微调实验，跟踪验证集表现防止过拟合噪声样本。',
				output: 'remote.train(swpu_1) → val_score 78.2433',
				icon: Wrench
			},
			{
				label: '初赛榜单留档',
				detail: '保存未裁剪原始截图、参赛编号与提交/打分时间（第 3 名 & 第 35 名）。',
				output: 'archive: rank #3 (鱼不吃猫) · rank #35 (swpu_1)',
				icon: FileText
			},
			{
				label: '口径核验',
				detail: '在个人档案、答辩与博客中统一注明「初赛榜单成绩」，不混同于决赛奖项。',
				output: 'rule.check() → preliminary_leaderboard_verified',
				icon: ShieldCheck
			}
		]
	},
	'algorithm-archive': {
		title: '从日常专题训练，到省赛、国赛与 ICPC 团队赛场',
		subtitle: 'Fundamentals → Dual-Language Practice → Team Contest → Review',
		accent: '#22c55e',
		steps: [
			{
				label: '基础与专题打磨',
				detail: '从入学军训的 C 语言笔记起步，系统梳理数据结构、图论、动态规划与数论模板。',
				output: 'practice: C/C++ & Python · 200p tutorial notes',
				icon: Terminal
			},
			{
				label: '个人赛双线推进',
				detail: '在蓝桥杯 Python 组、百度之星与码蹄杯中锤炼读题转化速度与边界零失误率。',
				output: 'national: 蓝桥杯国一 · 百度之星金奖 · 码蹄杯金奖',
				icon: Award
			},
			{
				label: '五小时团队协作',
				detail: '三人一机分工跟榜、推性质与静态查错，征战秦皇岛、重庆、沈阳、桂林与贵州赛站。',
				output: 'icpc/ccpc: 贵州银(#10) · 重庆银 · 沈阳/秦皇岛/桂林铜',
				icon: Layers
			},
			{
				label: '赛后复盘与讲义',
				detail: '整理补题记录与入门讲义，在空机房组织同学共同练习与模拟赛。',
				output: 'study_group.share() → 50+ peers',
				icon: Send
			},
			{
				label: '原件去重归档',
				detail: '区分不同赛事阶段，合并同一奖项的个人/团队证明，形成清晰可查的竞赛档案。',
				output: 'evidence.sync() → verified certificates & photos',
				icon: FileCheck2
			}
		]
	}
}

function DemoScene({ slug, step, playing, logo }: { slug: string; step: number; playing: boolean; logo: string }) {
	if (slug === 'distill-pipeline')
		return (
			<div className='demo-gateway-scene' aria-label='distill_pipeline 三角色盲读与核验示意'>
				<div className='gateway-clients'>
					<span>
						<ShieldCheck size={15} /> LIAISON (0 语料)
					</span>
					<span>
						<GitBranch size={15} /> PROTOCOL v2.1
					</span>
				</div>
				<ArrowDown size={22} className='gateway-arrow' />
				<div className='gateway-core' data-running={playing}>
					<img src={logo} alt='' />
					<div>
						<strong>COORD · 141 分片盲读</strong>
						<span>{step < 2 ? 'S0 假名脱敏 · 留出集物理剥离' : 'A 线 72 包 · B 线 69 沉默谷窗'}</span>
					</div>
					<i />
				</div>
				<ArrowDown size={22} className='gateway-arrow' />
				<div className='gateway-providers'>
					<span data-active={step >= 2}>audit_isolation</span>
					<span data-active={step >= 3}>verify_quotes</span>
					<span data-active={step >= 4}>VERIFY · 异构盲审</span>
				</div>
				<p className='demo-scene-caption'>{step >= 4 ? '14/14 合成单测通过 · 轨迹与引文双重门禁放行' : '零 LLM 确定性脚本守住每道交接关卡'}</p>
			</div>
		)

	if (slug === 'ai-help-chat')
		return (
			<div className='demo-sql-scene' aria-label='AI-Help-Chat 毫秒级同步与双遍脱敏示意'>
				<div className='demo-editor-top'>
					<Database size={14} /> sync_and_redact_pipeline.py <span>LOCAL-FIRST</span>
				</div>
				<pre>
					<span>WECHAT_SQLCIPHER</span> = &quot;10,139.9 ms → 40.4 ms (251x)&quot;{`\n`}
					<span>QQ_WAL_BATCH</span> = &quot;SAVEPOINT + 150 rows/commit&quot;{`\n`}
					<span>PRIVACY_GATE</span> = &quot;redact_dossier(two_pass=True)&quot;
				</pre>
				<div className='demo-plan'>
					<div>
						<span>SQLCipher 4</span>
						<strong>{step >= 0 ? '40.4 ms 热读' : '1.56 GB 分片'}</strong>
					</div>
					<div>
						<span>出网门禁</span>
						<strong>{step >= 2 ? '0 明文 PII' : '双遍扫描'}</strong>
					</div>
					<div>
						<span>回复建议</span>
						<strong>{step >= 4 ? '人工确认填入' : '按会话人设'}</strong>
					</div>
				</div>
				<div className='demo-evidence'>
					<ShieldCheck size={17} />
					<span>180 + 21 Tests OK</span>
					<small>{step >= 3 ? '事实 / 意图 / 代价解耦推演完成' : '密钥强绑定 SHA-256 端点指纹'}</small>
				</div>
			</div>
		)

	if (slug === 'personal-os')
		return (
			<div className='demo-gateway-scene' aria-label='Personal OS 多视图同步示意'>
				<div className='gateway-clients'>
					<span>
						<Database size={15} /> 个人档案.yaml
					</span>
					<span>
						<ShieldCheck size={15} /> 填报规则.md
					</span>
				</div>
				<ArrowDown size={22} className='gateway-arrow' />
				<div className='gateway-core' data-running={playing}>
					<img src={logo} alt='' />
					<div>
						<strong>sync-resume</strong>
						<span>{step < 2 ? '口径校验 · 隐私过滤' : '证书 / 照片 / 快照生成'}</span>
					</div>
					<i />
				</div>
				<ArrowDown size={22} className='gateway-arrow' />
				<div className='gateway-providers'>
					<span data-active={step >= 3}>Slidev :3030</span>
					<span data-active={step >= 4}>Astro :4321</span>
					<span data-active={step >= 4}>Bento :2025</span>
				</div>
				<p className='demo-scene-caption'>{step >= 4 ? '单一事实源 → 三端同步就绪' : '原档案只维护一次，展示层按需消费'}</p>
			</div>
		)

	if (slug === 'aic-practice')
		return (
			<div className='demo-sql-scene' aria-label='AIC 双赛道实践示意'>
				<div className='demo-editor-top'>
					<Cpu size={14} /> aic_2026_tracks.py <span>PRELIMINARY</span>
				</div>
				<pre>
					<span>TRACK_A</span> = &quot;棒材组合订单高效锯切优化&quot;{`\n`}
					<span>TRACK_B</span> = &quot;细粒度图像识别鲁棒微调&quot;{`\n`}
					<span>BOUNDARY</span> = &quot;初赛榜单截图 · 非决赛奖项&quot;
				</pre>
				<div className='demo-plan'>
					<div>
						<span>鱼不吃猫</span>
						<strong>{step >= 1 ? '初赛第 3 名' : '组合搜索'}</strong>
					</div>
					<div>
						<span>swpu_1</span>
						<strong>{step >= 2 ? '初赛第 35 名' : '远程微调'}</strong>
					</div>
					<div>
						<span>ARCHIVE</span>
						<strong>{step >= 4 ? '口径已核验' : '原图留档'}</strong>
					</div>
				</div>
				<div className='demo-evidence'>
					<ShieldCheck size={17} />
					<span>100.0000 / 78.2433</span>
					<small>{step >= 3 ? '参赛编号与时间戳已归档' : '双赛道独立推进验证'}</small>
				</div>
			</div>
		)

	if (slug === 'algorithm-archive')
		return (
			<div className='demo-terminal-scene' aria-label='算法竞赛训练与赛场示意'>
				<div className='demo-terminal-title'>
					<Terminal size={14} /> CONTEST ARCHIVE · 2025–2026
				</div>
				<div className='demo-plan' style={{ marginTop: 10 }}>
					<div>
						<span>蓝桥杯</span>
						<strong>{step >= 1 ? 'Python 国一' : '省一 ×2'}</strong>
					</div>
					<div>
						<span>百度之星 / 码蹄杯</span>
						<strong>{step >= 1 ? '双国赛金奖' : '省赛金奖'}</strong>
					</div>
					<div>
						<span>ICPC / CCPC</span>
						<strong>{step >= 2 ? '2 银 3 铜' : '五小时团队赛'}</strong>
					</div>
				</div>
				<div className='demo-terminal-line' style={{ marginTop: 14 }}>
					<span>❯</span>
					{step < 1
						? 'compiling template: graph / dp / math...'
						: step === 1
							? 'verdict: Accepted · national finals'
							: step === 2
								? 'teamwork: Guizhou #10 Silver · Chongqing Silver'
								: 'synced: verified certificates & contest photos'}
					<i />
				</div>
			</div>
		)

	return (
		<div className='demo-agent-scene' aria-label='TaskWatcher 监听与回执示意'>
			<div className='agent-message'>
				<Send size={14} />
				<span>启动长耗时后台任务，完成后带着结构化回执唤醒我。</span>
			</div>
			<div className='agent-runtime'>
				<div className='agent-model' data-active={step >= 1}>
					<Sparkles size={24} />
					<strong>TaskWatcher</strong>
					<span>watch · heartbeat · receipt</span>
				</div>
				<div className='agent-tools'>
					<span data-active={step >= 1}>
						<Radio size={14} /> PID Watcher
					</span>
					<span data-active={step >= 2}>
						<Activity size={14} /> Heartbeat
					</span>
					<span data-active={step >= 3}>
						<FileCheck2 size={14} /> Structured Receipt
					</span>
				</div>
			</div>
			<div className='agent-event-stream'>
				{['task.registered', 'process.exited(0)', 'agent.resumed'].map((text, index) => (
					<span key={text} data-active={step >= index * 2}>
						<i />
						{text}
					</span>
				))}
			</div>
		</div>
	)
}

export function ProjectDemo({ slug, name, logo }: { slug: string; name: string; logo: string }) {
	const demo = demos[slug] ?? demos.taskwatcher
	const [step, setStep] = useState(-1)
	const [playing, setPlaying] = useState(false)
	useEffect(() => {
		if (!playing) return
		const timer = window.setTimeout(() => {
			if (step >= demo.steps.length - 1) setPlaying(false)
			else setStep(value => value + 1)
		}, 1600)
		return () => window.clearTimeout(timer)
	}, [playing, step, demo.steps.length])
	const play = () => {
		if (playing) {
			setPlaying(false)
			return
		}
		if (step < 0 || step >= demo.steps.length - 1) setStep(0)
		setPlaying(true)
	}
	const current = step >= 0 ? demo.steps[step] : null
	return (
		<section data-ui-surface='panel' className='project-demo' style={{ '--demo-accent': demo.accent } as React.CSSProperties} aria-label={`${name} 交互流程演示`}>
			<div className='demo-window-bar'>
				<span>
					<i />
					<i />
					<i />
				</span>
				<p>{slug} / interactive overview</p>
				<span className='demo-label'>流程演示</span>
			</div>
			<div className='demo-intro'>
				<p className='eyebrow'>HOW IT WORKS</p>
				<h2>{demo.title}</h2>
				<p>{demo.subtitle}</p>
			</div>
			<div className='demo-main'>
				<div className='demo-scene'>
					<DemoScene slug={slug} step={step} playing={playing} logo={logo} />
				</div>
				<div className='demo-step-detail'>
					<span className='demo-step-count'>{step < 0 ? 'READY' : `${String(step + 1).padStart(2, '0')} / ${String(demo.steps.length).padStart(2, '0')}`}</span>
					<h3>{current?.label || '跟着一次流程，认识这个项目。'}</h3>
					<p>{current?.detail || '点击开始，观察每一步如何衔接。也可以直接点击下方的步骤节点。'}</p>
					<code>{current?.output || 'await interaction.start()'}</code>
				</div>
			</div>
			<div className='demo-flow' style={{ '--step-count': demo.steps.length } as React.CSSProperties}>
				{demo.steps.map(({ label, icon: Icon }, index) => (
					<button
						key={label}
						data-state={index === step ? 'active' : index < step ? 'done' : 'pending'}
						aria-pressed={index === step}
						onClick={() => {
							setPlaying(false)
							setStep(index)
						}}>
						<span>{index < step ? <Check size={17} /> : <Icon size={17} />}</span>
						<strong>{label}</strong>
						<small>{String(index + 1).padStart(2, '0')}</small>
					</button>
				))}
			</div>
			<div className='demo-controls'>
				<button className='button-dark' onClick={play} aria-label={playing ? '暂停流程演示' : '播放流程演示'}>
					{playing ? <Pause size={15} /> : <Play size={15} />} {playing ? '暂停' : step === demo.steps.length - 1 ? '重新播放' : '开始演示'}
				</button>
				<button
					className='button-light'
					onClick={() => {
						setPlaying(false)
						setStep(value => Math.min(demo.steps.length - 1, value + 1))
					}}
					disabled={step === demo.steps.length - 1}>
					<SkipForward size={15} />
					下一步
				</button>
				<button
					className='icon-button'
					aria-label='重置流程演示'
					onClick={() => {
						setPlaying(false)
						setStep(-1)
					}}>
					<RotateCcw size={16} />
				</button>
				<p role='status'>{step === demo.steps.length - 1 && !playing ? '演示结束' : playing ? '演示播放中' : '点击运行，或逐步查看'}</p>
			</div>
			<p className='demo-footnote'>依据项目档案与架构记录绘制的交互示意，不连接外部后端，不在浏览器执行命令。</p>
		</section>
	)
}
