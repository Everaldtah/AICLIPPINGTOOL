export interface VideoInfo {
  id: string
  title: string
  duration: number
  thumbnail: string
  uploader: string
  platform: Platform
  url: string
  viewCount?: number
  uploadDate?: string
}

export interface ViralClip {
  id: string
  start: number
  end: number
  duration: number
  viralScore: number
  peakScore: number
  reason: string[]
  thumbnail?: string
  videoPath?: string
  clipPath?: string
  status: 'pending' | 'processing' | 'ready' | 'posted'
  createdAt: string
  videoInfo?: VideoInfo
}

export type Platform = 'youtube' | 'tiktok' | 'instagram' | 'twitter' | 'twitch'
export type SocialPlatform = 'twitter' | 'tiktok' | 'youtube' | 'instagram'

export interface SocialAccount {
  platform: SocialPlatform
  username: string
  connected: boolean
  avatar?: string
  accessToken?: string
}

export interface PostResult {
  platform: SocialPlatform
  success: boolean
  url?: string
  error?: string
}

export interface AnalysisResult {
  clips: ViralClip[]
  videoInfo: VideoInfo
  totalDuration: number
}

export interface ProcessingJob {
  id: string
  status: 'queued' | 'downloading' | 'analyzing' | 'clipping' | 'done' | 'error'
  progress: number
  step: string
  videoInfo?: VideoInfo
  clips?: ViralClip[]
  error?: string
  createdAt: string
}
