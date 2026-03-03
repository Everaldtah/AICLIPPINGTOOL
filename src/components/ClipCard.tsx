'use client'
import { useState } from 'react'
import { ViralClip } from '@/lib/types'
import { formatDuration, scoreToColor, scoreToLabel } from '@/lib/utils'
import { Clock, Download, Share2, Trash2, Play, Sparkles } from 'lucide-react'
import { useAppStore } from '@/lib/store'
import ScoreMeter from './ScoreMeter'
import PlatformBadge from './PlatformBadge'
import toast from 'react-hot-toast'

interface Props {
  clip: ViralClip
}

export default function ClipCard({ clip }: Props) {
  const removeClip = useAppStore((s) => s.removeClip)
  const [posting, setPosting] = useState(false)

  const handlePost = async () => {
    setPosting(true)
    setTimeout(() => {
      setPosting(false)
      toast.success('Posted to selected platforms!')
    }, 2000)
  }

  const handleDelete = () => {
    removeClip(clip.id)
    toast.success('Clip removed')
  }

  return (
    <div className="card-glow group relative overflow-hidden">
      {/* Thumbnail */}
      <div className="relative w-full aspect-video bg-clip-surface rounded-xl overflow-hidden mb-4">
        {clip.videoInfo?.thumbnail ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={clip.videoInfo.thumbnail}
            alt={clip.videoInfo.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Play className="w-10 h-10 text-clip-muted" />
          </div>
        )}

        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-clip-bg/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3">
          <span className="text-xs text-white font-medium">
            {formatDuration(clip.start)} → {formatDuration(clip.end)}
          </span>
        </div>

        {/* Score badge */}
        <div
          className="absolute top-2 right-2 px-2 py-1 rounded-lg text-xs font-bold border"
          style={{
            backgroundColor: `${scoreToColor(clip.viralScore)}20`,
            color: scoreToColor(clip.viralScore),
            borderColor: `${scoreToColor(clip.viralScore)}40`,
          }}
        >
          <Sparkles className="w-3 h-3 inline mr-1" />
          {scoreToLabel(clip.viralScore)}
        </div>
      </div>

      {/* Info */}
      <div className="space-y-3">
        <div>
          <p className="text-sm font-semibold text-clip-text line-clamp-1">
            {clip.videoInfo?.title ?? 'Untitled Clip'}
          </p>
          <div className="flex items-center gap-1.5 mt-1">
            <Clock className="w-3 h-3 text-clip-muted" />
            <span className="text-xs text-clip-muted">{clip.duration}s clip</span>
            {clip.videoInfo && (
              <PlatformBadge platform={clip.videoInfo.platform} size="sm" />
            )}
          </div>
        </div>

        <ScoreMeter score={clip.viralScore} />

        {/* Reasons */}
        {clip.reason.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {clip.reason.slice(0, 3).map((r, i) => (
              <span key={i} className="badge badge-purple text-[10px]">
                {r}
              </span>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-2 pt-1">
          <button
            onClick={handlePost}
            disabled={posting}
            className="btn-primary flex-1 justify-center text-xs py-2"
          >
            <Share2 className="w-3.5 h-3.5" />
            {posting ? 'Posting...' : 'Post'}
          </button>
          <button className="btn-secondary p-2">
            <Download className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleDelete}
            className="btn-secondary p-2 hover:border-clip-red hover:text-clip-red"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}
