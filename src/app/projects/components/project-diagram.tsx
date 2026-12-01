import type { ProjectDiagram } from '@/content/project-showcases'
import styles from './project-diagram.module.css'

export function ProjectDiagramView({ diagram, title, description, boundary }: {
	diagram: ProjectDiagram
	title: string
	description: string
	boundary: string
}) {
	return (
		<div className={styles.diagram} role='group' aria-label={title}>
			<header>
				<span className={styles.label}>{diagram.badge}</span>
				<strong className={styles.title}>{title}</strong>
				<p>{description}</p>
			</header>
			<div className={styles.columns}>
				{diagram.columns.map(({ tag, heading, bullets }) => (
					<div key={tag} className={styles.column}>
						<span className={styles.label}>{tag}</span>
						<strong>{heading}</strong>
						<ul>
							{bullets.map(bullet => <li key={bullet}>{bullet}</li>)}
						</ul>
					</div>
				))}
			</div>
			<p className={styles.boundary}>{boundary}</p>
		</div>
	)
}
