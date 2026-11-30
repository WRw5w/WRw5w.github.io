'use client'

import '@/styles/content-protection.css'

import { useEffect } from 'react'
import { installContentProtection } from '@/lib/content-protection'

export function ContentProtection() {
	useEffect(() => {
		return installContentProtection()
	}, [])
	return null
}
