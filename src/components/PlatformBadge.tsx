import { getPlatformColor, getPlatformLabel } from '@/lib/utils'

interface Props {
  platform: string
  size?: 'sm' | 'md'
}

const ICONS: Record<string, string> = {
  youtube: '▶',
  tiktok: '♪',
  instagram: '◈',
  twitter: '𝕏',
  twitch: '⬡',
}

export default function PlatformBadge({ platform, size = 'md' }: Props) {
  const color = getPlatformColor(platform)
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-medium border ${
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-xs'
      }`}
      style={{
        backgroundColor: `${color}20`,
        color,
        borderColor: `${color}40`,
      }}
    >
      <span>{ICONS[platform] ?? '●'}</span>
      {getPlatformLabel(platform)}
    </span>
  )
}
