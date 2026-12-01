import styles from './distill-isolation-diagram.module.css'

export function DistillIsolationDiagram({ title, description, boundary }: { title: string; description: string; boundary: string }) {
	return (
		<div className={styles.diagram} role='group' aria-label={title}>
			<header>
				<span className={styles.label}>DISTILL · 02</span>
				<strong className={styles.title}>{title}</strong>
				<p>{description}</p>
			</header>
			<div className={styles.columns}>
				<div className={styles.column}>
					<span className={styles.label}>LINE A · BY SOURCE</span>
					<strong>A 线 · 72 个同源分片</strong>
					<ul>
						<li>按独立来源生成自包含的 <code>pack.md</code>，仅超过 120k Token 时才在来源内部切分。</li>
						<li>本人发言与私聊长短消息保留原文，取消 80–200 字截断。</li>
						<li>仅将连续至少 5 条纯表情或单字寒暄折叠为时段摘要。</li>
					</ul>
				</div>
				<div className={styles.column}>
					<span className={styles.label}>LINE B · CROSS-CHANNEL</span>
					<strong>B 线 · 69 个沉默谷时间窗</strong>
					<ul>
						<li>以 9 个声道的 3 小时以上沉默谷为切点，并参考每日技术投入密度切片。</li>
						<li>仅附带上一窗口的尾部薄锚点，隔离后续窗口和 A 线产物。</li>
						<li>分层抽取关键日期包，补足早期长跨度记录的覆盖。</li>
					</ul>
				</div>
				<div className={styles.column}>
					<span className={styles.label}>AUDIT_ISOLATION.PY</span>
					<strong>轨迹审查 · 一票否决</strong>
					<ul>
						<li>盲读代理最多执行 1 次授权 <code>read_file</code> 和 1 次授权 <code>write_file</code>。</li>
						<li>遇到 <code>truncated_fields</code> 时回读 <code>transcript_full.jsonl</code> 中对应步骤。</li>
						<li>发现 shell、grep、目录列举或跨分片读取时，直接判定审查不通过。</li>
					</ul>
				</div>
			</div>
			<p className={styles.boundary}>{boundary}</p>
		</div>
	)
}
