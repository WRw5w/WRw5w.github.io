import type { ProjectJourney } from './project-showcases'

export const projectJourneyAdditions: Record<string, ProjectJourney[]> = {
	taskwatcher: [
		{
			id: 'tw-watch-receipt',
			title: '进程监听与回执闭环',
			description: '从外部常驻 PID 观察器捕获任务退出，到结合 Heartbeat 巡检输出确定性结构化回执。',
			shots: ['pid-watcher', 'heartbeat-receipt']
		},
		{
			id: 'tw-topology-defense',
			title: '多智能体拓扑与答辩展示',
			description: '对比单 Agent、父子委托与 Agent Team 看板分工，并在 Slidev 答辩第 6 页完成可视化汇报。',
			shots: ['agent-topologies', 'slide-overview']
		}
	],
	'personal-os': [
		{
			id: 'pos-slide-layers',
			title: '从 PPTX 到可编辑图层',
			description: '保留原稿构图视觉，同时将封面与专业成绩拆解为浏览器端可编辑的文字与表格组件。',
			shots: ['slidev-cover', 'slidev-study']
		},
		{
			id: 'pos-evidence-sync',
			title: '本地档案原件自动同步',
			description: '17 项证书与社会服务照片通过同步脚本从 resume 原件直接生成图层预览。',
			shots: ['slidev-awards', 'slidev-service']
		}
	],
	'aic-practice': [
		{
			id: 'aic-leaderboards',
			title: '双赛道初赛榜单留档',
			description: '归档锯切组合优化（初赛第 3 名）与细粒度图像抗噪微调（初赛第 35 名）两张原始榜单截图。',
			shots: ['cutting-rank3', 'image-rank35']
		},
		{
			id: 'aic-review-boundary',
			title: '方法对比与核验口径',
			description: '梳理离散组合优化与视觉微调两条实践路径，并明确区分初赛榜单成绩与决赛奖项。',
			shots: ['tracks-summary', 'visual-explore']
		}
	],
	'algorithm-archive': [
		{
			id: 'algo-certificates',
			title: '国赛与区域赛证书归档',
			description: '汇总蓝桥杯国一、百度之星国金、码蹄杯国金及多站 ICPC 银/铜奖原件预览。',
			shots: ['national-certs', 'icpc-certs']
		},
		{
			id: 'algo-scenes',
			title: '线下赛场真实瞬间',
			description: '记录 ICPC 贵州省赛颁奖大屏与 CCPC 秦皇岛全国邀请赛团队赛场合影。',
			shots: ['guizhou-scene', 'qinhuangdao-team']
		}
	]
}
