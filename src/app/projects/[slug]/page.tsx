import { notFound, redirect } from 'next/navigation'
import projectData from '../list.json'
import { hasProjectDetail, type Project } from '../types'
import { ProjectDetail } from '../components/project-detail'
import projectRedirects from '@/config/project-redirects.json'

const projects: Project[] = projectData
const redirects: Partial<Record<string, string>> = projectRedirects

export function generateStaticParams() {
	return projects.filter(hasProjectDetail).map(project => ({ slug: project.slug }))
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
	const { slug } = await params
	const project = projects.filter(hasProjectDetail).find(item => item.slug === slug)
	return { title: project ? `${project.name} · 张程晰` : '项目未找到', description: project?.description }
}
export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
	const { slug } = await params
	const project = projects.filter(hasProjectDetail).find(item => item.slug === slug)
	if (!project) notFound()
	const target = redirects[project.slug]
	if (target) redirect(target)
	return <ProjectDetail project={project} />
}
