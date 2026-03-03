'use client'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { Film, Filter, Search, Trash2, Download, Share2, SortAsc } from 'lucide-react'
import Navbar from '@/components/Navbar'
import ClipCard from '@/components/ClipCard'
import { useAppStore } from '@/lib/store'

type SortKey = 'date' | 'score' | 'duration'
type FilterKey = 'all' | 'youtube' | 'tiktok' | 'instagram' | 'twitter'

export default function ClipsPage() {
  const { clips, clearAll } = useAppStore()
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState<SortKey>('date')
  const [filter, setFilter] = useState<FilterKey>('all')

  const filtered = clips
    .filter(c => {
      const matchSearch = c.videoInfo?.title?.toLowerCase().includes(search.toLowerCase()) ?? true
      const matchFilter = filter === 'all' || c.videoInfo?.platform === filter
      return matchSearch && matchFilter
    })
    .sort((a, b) => {
      if (sort === 'score') return b.viralScore - a.viralScore
      if (sort === 'duration') return b.duration - a.duration
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    })

  return (
    <div className="min-h-screen bg-clip-bg">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 pt-24 pb-16">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-black text-clip-text mb-1">My Clips</h1>
            <p className="text-clip-muted">
              {clips.length} clip{clips.length !== 1 ? 's' : ''} generated
            </p>
          </div>
          {clips.length > 0 && (
            <button
              onClick={() => { if (confirm('Delete all clips?')) clearAll() }}
              className="btn-secondary border-clip-red/30 text-clip-red hover:border-clip-red text-sm"
            >
              <Trash2 className="w-4 h-4" />
              Clear All
            </button>
          )}
        </div>

        {/* Filters bar */}
        {clips.length > 0 && (
          <div className="card mb-6 flex flex-col sm:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-clip-muted" />
              <input
                className="input pl-10"
                placeholder="Search clips..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            {/* Sort */}
            <div className="flex items-center gap-2">
              <SortAsc className="w-4 h-4 text-clip-muted" />
              <select
                className="input w-auto"
                value={sort}
                onChange={e => setSort(e.target.value as SortKey)}
              >
                <option value="date">Latest</option>
                <option value="score">Highest Score</option>
                <option value="duration">Duration</option>
              </select>
            </div>

            {/* Platform filter */}
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-clip-muted" />
              <select
                className="input w-auto"
                value={filter}
                onChange={e => setFilter(e.target.value as FilterKey)}
              >
                <option value="all">All Platforms</option>
                <option value="youtube">YouTube</option>
                <option value="tiktok">TikTok</option>
                <option value="instagram">Instagram</option>
                <option value="twitter">Twitter</option>
              </select>
            </div>
          </div>
        )}

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="card flex flex-col items-center justify-center py-24 text-center">
            <div className="w-20 h-20 rounded-2xl bg-clip-purple/10 border border-clip-purple/20 flex items-center justify-center mb-6">
              <Film className="w-10 h-10 text-clip-violet opacity-60" />
            </div>
            <h2 className="text-xl font-bold text-clip-text mb-2">No clips yet</h2>
            <p className="text-clip-muted text-sm mb-6">
              Head to the Dashboard to process your first video.
            </p>
            <a href="/dashboard" className="btn-primary">Go to Dashboard</a>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
          >
            {filtered.map((clip, i) => (
              <motion.div
                key={clip.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <ClipCard clip={clip} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  )
}
