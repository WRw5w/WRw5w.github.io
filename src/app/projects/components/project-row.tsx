import Link from 'next/link'
import { ArrowUpRight, ArrowRight } from 'lucide-react'
import type { Project } from './project-card'
import { projectShowcases } from '@/content/project-showcases'
import projectRedirects from '@/config/project-redirects.json'
import { ProjectDiagramPreview } from './project-diagram'

const redirects: Partial<Record<string, string>> = projectRedirects

export function ProjectRow({ project, index }: { project: Project; index: number }) {
	const showcase = project.slug ? projectShowcases[project.slug] : undefined
	const target = project.slug ? redirects[project.slug] : undefined
	const archiveHref = target ? `${project.url}/archive` : undefined
	const entryHref = target ?? project.url
	const EntryLink = target ? 'a' : Link
	const contribution = showcase?.type === 'contribution'
	const shot = contribution ? undefined : showcase?.shots[0]
	const preview = contribution ? '/images/projects/showcase/tool-safety-overview.svg' : shot?.src
	return (
		<article data-ui-surface='panel' className='project-row'>
			<EntryLink href={entryHref} className='project-row-logo' aria-label={`查看 ${project.name}`}>
				<img src={project.image} alt={`${project.name} logo`} width={80} height={80} />
			</EntryLink>
			<div className='project-row-copy'>
				<div className='project-row-topline'>
					<span className='project-kind'>{showcase?.type === 'contribution' ? '开源贡献 · PR #2091' : project.kind || '项目'}</span>
					<span className='project-index'>{String(index + 1).padStart(2, '0')}</span>
				</div>
				<h2>
					<EntryLink href={entryHref}>{project.name}</EntryLink>
				</h2>
				{project.positioning && <p className='project-positioning'>{showcase?.type === 'contribution' ? '工具执行前的安全防护' : project.positioning}</p>}
				<p className='project-description'>{showcase?.summary || project.description}</p>
				<div className='project-row-bottom'>
					<div className='project-tags'>
						{(showcase?.type === 'contribution' ? ['Go', '工具安全', '开源贡献'] : project.tags.slice(0, 3)).map(tag => (
							<span key={tag}>{tag}</span>
						))}
					</div>
					<EntryLink href={entryHref} className='text-link'>
					{contribution ? '展开 PR 讲解' : archiveHref ? '查看演示' : '查看项目'} <ArrowRight size={15} />
					</EntryLink>
				</div>
				{project.github && (
					<a className='project-repo-link' href={project.github} target='_blank' rel='noreferrer'>
						{project.github.replace('https://', '')}
						<ArrowUpRight size={13} />
					</a>
				)}
			</div>
			{preview && (
				<Link
					href={archiveHref ?? project.url}
					className='project-row-preview'
					aria-label={`${project.name} ${contribution ? '查看 PR 动画讲解' : '查看实现画面'}`}>
					<div>
						{shot?.diagram ? (
							<ProjectDiagramPreview diagram={shot.diagram} title={shot.title} />
						) : (
							<img
								src={preview}
								alt={contribution ? '工具请求经过安全扫描后分流的讲解预览图' : shot?.alt || ''}
								width={480}
								height={320}
								loading='lazy'
							/>
						)}
					</div>
					<span>
						{contribution ? '六章动态讲解 · 三种执行分支' : `${showcase?.shots.length} 张实现画面 · ${archiveHref ? '旧版归档' : '点击查看'}`}
						<ArrowUpRight size={13} />
					</span>
				</Link>
			)}
		</article>
	)
}
