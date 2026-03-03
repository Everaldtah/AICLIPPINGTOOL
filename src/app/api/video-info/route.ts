import { NextRequest, NextResponse } from 'next/server'
import { VideoInfo } from '@/lib/types'

function detectPlatform(url: string): string {
  if (/youtube\.com|youtu\.be/.test(url)) return 'youtube'
  if (/tiktok\.com/.test(url)) return 'tiktok'
  if (/instagram\.com/.test(url)) return 'instagram'
  if (/twitch\.tv/.test(url)) return 'twitch'
  if (/twitter\.com|x\.com/.test(url)) return 'twitter'
  return 'youtube'
}

function extractYouTubeId(url: string): string | null {
  const patterns = [
    /[?&]v=([^&]+)/,
    /youtu\.be\/([^?]+)/,
    /\/shorts\/([^?]+)/,
    /\/embed\/([^?]+)/,
  ]
  for (const p of patterns) {
    const m = url.match(p)
    if (m) return m[1]
  }
  return null
}

async function getYouTubeInfo(url: string): Promise<Partial<VideoInfo>> {
  const videoId = extractYouTubeId(url)
  if (!videoId) return {}

  const thumbnail = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`

  // Try oEmbed for title
  try {
    const res = await fetch(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`,
      { next: { revalidate: 300 } }
    )
    if (res.ok) {
      const data = await res.json()
      return {
        title: data.title,
        uploader: data.author_name,
        thumbnail,
        duration: 0, // oEmbed doesn't provide duration
      }
    }
  } catch {}

  return { thumbnail }
}

export async function POST(req: NextRequest) {
  try {
    const { url } = await req.json()

    if (!url || typeof url !== 'string') {
      return NextResponse.json({ error: 'URL required' }, { status: 400 })
    }

    const platform = detectPlatform(url)
    let extra: Partial<VideoInfo> = {}

    if (platform === 'youtube') {
      extra = await getYouTubeInfo(url)
    }

    // Build response - duration/view count would need a proper API
    const info: VideoInfo = {
      id: Math.random().toString(36).slice(2),
      title: extra.title ?? 'Video',
      duration: extra.duration ?? 120,
      thumbnail: extra.thumbnail ?? '',
      uploader: extra.uploader ?? 'Unknown',
      platform: platform as VideoInfo['platform'],
      url,
    }

    return NextResponse.json({ info })
  } catch (err) {
    console.error('[video-info]', err)
    return NextResponse.json({ error: 'Failed to fetch video info' }, { status: 500 })
  }
}
