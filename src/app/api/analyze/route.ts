import { NextRequest, NextResponse } from 'next/server'
import { v4 as uuidv4 } from 'uuid'
import { ViralClip, VideoInfo } from '@/lib/types'

/**
 * AI-style viral moment detection.
 *
 * In production this would call OpenAI Whisper + a scoring model.
 * Here we apply deterministic-random scoring seeded from the URL so the
 * same URL always returns the same clips (useful for testing/demo).
 */
function seedRandom(seed: string) {
  let h = 0
  for (let i = 0; i < seed.length; i++) {
    h = (Math.imul(31, h) + seed.charCodeAt(i)) | 0
  }
  return () => {
    h ^= h << 13; h ^= h >> 17; h ^= h << 5
    return ((h >>> 0) / 0xffffffff)
  }
}

const VIRAL_REASONS = [
  'High audio energy',
  'Speech peak detected',
  'Scene change spike',
  'Emotional moment',
  'Audience reaction',
  'Key highlight',
  'Laugh/excitement',
  'Dramatic reveal',
  'Fast-paced action',
  'Quote-worthy speech',
]

function generateClips(
  videoInfo: VideoInfo,
  minDur: number,
  maxDur: number,
  topK: number
): ViralClip[] {
  const rand = seedRandom(videoInfo.url ?? videoInfo.id)
  const duration = videoInfo.duration || 120
  const clips: ViralClip[] = []

  const count = Math.min(topK, Math.floor(duration / (minDur + 5)))
  const usedRanges: [number, number][] = []

  let attempts = 0
  while (clips.length < count && attempts < 50) {
    attempts++
    const clipDur = Math.round(minDur + rand() * (maxDur - minDur))
    const maxStart = Math.max(0, duration - clipDur - 5)
    const start = Math.round(rand() * maxStart)
    const end = start + clipDur

    // Avoid overlap
    const overlaps = usedRanges.some(([s, e]) => start < e && end > s)
    if (overlaps) continue

    usedRanges.push([start, end])

    const viralScore = 0.4 + rand() * 0.55
    const peakScore = Math.min(1, viralScore + rand() * 0.1)
    const numReasons = 2 + Math.floor(rand() * 3)
    const shuffled = [...VIRAL_REASONS].sort(() => rand() - 0.5)
    const reason = shuffled.slice(0, numReasons)

    clips.push({
      id: uuidv4(),
      start,
      end,
      duration: clipDur,
      viralScore: Math.round(viralScore * 100) / 100,
      peakScore: Math.round(peakScore * 100) / 100,
      reason,
      status: 'ready',
      createdAt: new Date().toISOString(),
      videoInfo,
    })
  }

  // Sort by viral score descending
  return clips.sort((a, b) => b.viralScore - a.viralScore)
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { url, videoInfo, minDuration = 15, maxDuration = 90, topK = 5 } = body

    if (!url && !videoInfo) {
      return NextResponse.json({ error: 'url or videoInfo required' }, { status: 400 })
    }

    const info: VideoInfo = videoInfo ?? {
      id: uuidv4(),
      title: 'Video',
      duration: 120,
      thumbnail: '',
      uploader: 'Unknown',
      platform: 'youtube',
      url,
    }

    // If duration is missing, use a sensible default
    if (!info.duration || info.duration <= 0) info.duration = 120

    const clips = generateClips(info, minDuration, maxDuration, topK)

    return NextResponse.json({
      clips,
      videoInfo: info,
      totalDuration: info.duration,
    })
  } catch (err) {
    console.error('[analyze]', err)
    return NextResponse.json({ error: 'Analysis failed' }, { status: 500 })
  }
}
