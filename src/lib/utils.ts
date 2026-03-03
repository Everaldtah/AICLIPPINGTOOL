import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { Platform } from './types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = Math.floor(seconds % 60)
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  return `${m}:${String(s).padStart(2, '0')}`
}

export function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return String(n)
}

export function detectPlatform(url: string): Platform {
  if (/youtube\.com|youtu\.be/.test(url)) return 'youtube'
  if (/tiktok\.com/.test(url)) return 'tiktok'
  if (/instagram\.com/.test(url)) return 'instagram'
  if (/twitch\.tv/.test(url)) return 'twitch'
  if (/twitter\.com|x\.com/.test(url)) return 'twitter'
  return 'youtube'
}

export function getPlatformColor(platform: string): string {
  const colors: Record<string, string> = {
    youtube: '#FF0000',
    tiktok: '#00f2ea',
    instagram: '#E1306C',
    twitter: '#1DA1F2',
    twitch: '#9147FF',
  }
  return colors[platform] ?? '#7c3aed'
}

export function getPlatformLabel(platform: string): string {
  const labels: Record<string, string> = {
    youtube: 'YouTube',
    tiktok: 'TikTok',
    instagram: 'Instagram',
    twitter: 'Twitter / X',
    twitch: 'Twitch',
  }
  return labels[platform] ?? platform
}

export function scoreToLabel(score: number): string {
  if (score >= 0.85) return 'Viral Hit'
  if (score >= 0.7) return 'High Potential'
  if (score >= 0.55) return 'Good'
  if (score >= 0.4) return 'Average'
  return 'Low'
}

export function scoreToColor(score: number): string {
  if (score >= 0.85) return '#10b981'
  if (score >= 0.7) return '#f59e0b'
  if (score >= 0.55) return '#6366f1'
  return '#64748b'
}

export function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms))
}
