import { readFile } from 'node:fs/promises'
import path from 'node:path'
import type { NextRequest } from 'next/server'
import certificateGroups from '@/config/competition-certificates.json'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const certificateIds = new Set(certificateGroups.flatMap(group => group.certificates.map(certificate => certificate.id)))
const preparedOriginals = new Set(['future-computing', 'one-star-volunteer'])

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
	const host = request.headers.get('host')
	const fetchSite = request.headers.get('sec-fetch-site')
	if (process.env.PRIVATE_AWARDS_PREVIEW !== '1' || host !== '127.0.0.1:2028' || (fetchSite && fetchSite !== 'same-origin')) {
		return new Response(null, { status: 404 })
	}

	const { id } = await params
	if (!certificateIds.has(id)) return new Response(null, { status: 404 })
	const filename = id === 'lanqiao-national' ? 'lanqiao-python-national.webp' : `${id}.webp`

	const folder = preparedOriginals.has(id)
		? path.join(process.cwd(), '.local-preview', 'certificate-gallery-originals')
		: path.join(process.cwd(), '..', 'slides', 'public', 'outstanding-student', 'evidence')
	try {
		const image = await readFile(path.join(folder, filename))
		return new Response(new Uint8Array(image), {
			headers: { 'Content-Type': 'image/webp', 'Cache-Control': 'no-store', 'Cross-Origin-Resource-Policy': 'same-origin' }
		})
	} catch (error) {
		if ((error as NodeJS.ErrnoException).code === 'ENOENT') return new Response(null, { status: 404 })
		throw error
	}
}
