'use client'
import { scoreToColor, scoreToLabel } from '@/lib/utils'

interface Props {
  score: number
  showLabel?: boolean
}

export default function ScoreMeter({ score, showLabel = true }: Props) {
  const pct = Math.round(score * 100)
  const color = scoreToColor(score)
  const label = scoreToLabel(score)

  return (
    <div className="space-y-1">
      {showLabel && (
        <div className="flex items-center justify-between text-xs">
          <span className="text-clip-muted">Viral Score</span>
          <span className="font-bold" style={{ color }}>
            {label}
          </span>
        </div>
      )}
      <div className="h-1.5 bg-clip-surface rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
      <div className="text-right text-xs" style={{ color }}>
        {pct}%
      </div>
    </div>
  )
}
