import { notFound } from 'next/navigation'
import projectRedirects from '@/config/project-redirects.json'
import projectData from '../../list.json'
import { hasProjectDetail, type Project } from '../../types'
import { ProjectDetail } from '../../components/project-detail'

const projects: Project[] = projectData
const archivedProjects = projects.filter(hasProjectDetail).filter(project => Object.hasOwn(projectRedirects, project.slug))

export function generateStaticParams() {
	return archivedProjects.map(project => ({ slug: project.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
	const { slug } = await params
	const project = archivedProjects.find(item => item.slug === slug)
	return { title: project ? `${project.name} · 旧版项目归档` : '项目归档未找到', description: project?.description }
}

export default async function ArchivedProjectPage({ params }: { params: Promise<{ slug: string }> }) {
	const { slug } = await params
	const project = archivedProjects.find(item => item.slug === slug)
	if (!project) notFound()
	return <ProjectDetail project={project} />
}
