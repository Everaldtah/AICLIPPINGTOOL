'use client'
import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Link2, Scissors, Play, ChevronDown, ChevronRight,
  Zap, Upload, Globe, TrendingUp, Sparkles, Clock, X, CheckCircle
} from 'lucide-react'
import Navbar from '@/components/Navbar'
import ClipCard from '@/components/ClipCard'
import ProcessingModal from '@/components/ProcessingModal'
import PlatformBadge from '@/components/PlatformBadge'
import ScoreMeter from '@/components/ScoreMeter'
import { useAppStore } from '@/lib/store'
import { ProcessingJob, ViralClip, VideoInfo } from '@/lib/types'
import { detectPlatform, formatDuration } from '@/lib/utils'
import { v4 as uuidv4 } from 'uuid'
import toast from 'react-hot-toast'

const PLATFORM_OUTPUTS: { id: string; label: string; aspect: string }[] = [
  { id: 'tiktok', label: 'TikTok', aspect: '9:16' },
  { id: 'youtube', label: 'YouTube Shorts', aspect: '9:16' },
  { id: 'instagram', label: 'Instagram Reels', aspect: '9:16' },
  { id: 'twitter', label: 'Twitter / X', aspect: '16:9' },
]

export default function Dashboard() {
  const { clips, addJob, updateJob, setCurrentJob, currentJob, addClip } = useAppStore()
  const [url, setUrl] = useState('')
  const [minDur, setMinDur] = useState(15)
  const [maxDur, setMaxDur] = useState(90)
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(['tiktok'])
  const [addSubs, setAddSubs] = useState(true)
  const [videoInfo, setVideoInfo] = useState<VideoInfo | null>(null)
  const [fetchingInfo, setFetchingInfo] = useState(false)
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [analysisResults, setAnalysisResults] = useState<ViralClip[]>([])
  const [showModal, setShowModal] = useState(false)
  const jobRef = useRef<ProcessingJob | null>(null)

  const togglePlatform = (p: string) =>
    setSelectedPlatforms(prev =>
      prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p]
    )

  const handleUrlChange = async (val: string) => {
    setUrl(val)
    setVideoInfo(null)
    if (!val.trim() || !val.startsWith('http')) return
    setFetchingInfo(true)
    try {
      const res = await fetch('/api/video-info', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: val }),
      })
      if (res.ok) {
        const data = await res.json()
        setVideoInfo(data.info)
      }
    } catch {}
    setFetchingInfo(false)
  }

  const handleProcess = async () => {
    if (!url.trim()) {
      toast.error('Please enter a video URL')
      return
    }

    const jobId = uuidv4()
    const job: ProcessingJob = {
      id: jobId,
      status: 'downloading',
      progress: 0,
      step: 'Fetching video...',
      createdAt: new Date().toISOString(),
    }
    addJob(job)
    setCurrentJob(job)
    jobRef.current = job
    setShowModal(true)

    try {
      // Step 1: video info
      updateJob(jobId, { status: 'downloading', progress: 10, step: 'Fetching video metadata...' })
      setCurrentJob({ ...job, status: 'downloading', progress: 10, step: 'Fetching video metadata...' })

      const infoRes = await fetch('/api/video-info', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      })
      const infoData = infoRes.ok ? await infoRes.json() : { info: null }
      const info: VideoInfo = infoData.info ?? {
        id: uuidv4(),
        title: 'Video',
        duration: 120,
        thumbnail: '',
        uploader: 'Unknown',
        platform: detectPlatform(url),
        url,
      }

      updateJob(jobId, { status: 'downloading', progress: 30, step: 'Downloading video...', videoInfo: info })
      setCurrentJob({ ...job, status: 'downloading', progress: 30, step: 'Downloading video...', videoInfo: info })
      await delay(1200)

      // Step 2: analyze
      updateJob(jobId, { status: 'analyzing', progress: 45, step: 'Running AI viral analysis...' })
      setCurrentJob({ ...job, status: 'analyzing', progress: 45, step: 'Running AI viral analysis...' })

      const analyzeRes = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, videoInfo: info, minDuration: minDur, maxDuration: maxDur }),
      })
      const analyzeData = await analyzeRes.json()
      const foundClips: ViralClip[] = analyzeData.clips ?? []

      updateJob(jobId, { status: 'analyzing', progress: 70, step: `Found ${foundClips.length} viral moments` })
      setCurrentJob({ ...job, status: 'analyzing', progress: 70, step: `Found ${foundClips.length} viral moments` })
      await delay(800)

      // Step 3: clip
      updateJob(jobId, { status: 'clipping', progress: 85, step: 'Generating clips...' })
      setCurrentJob({ ...job, status: 'clipping', progress: 85, step: 'Generating clips...' })
      await delay(1000)

      // Finalize
      const finalClips = foundClips.map(c => ({ ...c, videoInfo: info }))
      finalClips.forEach(c => addClip(c))
      setAnalysisResults(finalClips)

      const doneJob = { ...job, status: 'done' as const, progress: 100, step: 'Done!', clips: finalClips }
      updateJob(jobId, doneJob)
      setCurrentJob(doneJob)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Processing failed'
      const errJob = { ...job, status: 'error' as const, error: msg }
      updateJob(jobId, errJob)
      setCurrentJob(errJob)
    }
  }

  const recentClips = clips.slice(0, 6)

  return (
    <div className="min-h-screen bg-clip-bg">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 pt-24 pb-16">
        <div className="mb-10">
          <h1 className="text-3xl font-black text-clip-text mb-1">Dashboard</h1>
          <p className="text-clip-muted">Paste a video URL to start generating viral clips.</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* ── Input Panel ── */}
          <div className="lg:col-span-1 space-y-5">
            {/* URL input */}
            <div className="card">
              <label className="block text-sm font-semibold text-clip-text mb-3">
                <Link2 className="w-4 h-4 inline mr-2 text-clip-violet" />
                Video URL
              </label>
              <div className="relative">
                <input
                  className="input pr-10"
                  placeholder="https://youtube.com/watch?v=..."
                  value={url}
                  onChange={e => handleUrlChange(e.target.value)}
                />
                {fetchingInfo && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    <div className="w-4 h-4 border-2 border-clip-purple border-t-transparent rounded-full animate-spin" />
                  </div>
                )}
              </div>

              {/* Video preview */}
              <AnimatePresence>
                {videoInfo && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-4 p-3 bg-clip-surface rounded-xl border border-clip-border"
                  >
                    {videoInfo.thumbnail && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={videoInfo.thumbnail}
                        alt={videoInfo.title}
                        className="w-full aspect-video object-cover rounded-lg mb-3"
                      />
                    )}
                    <p className="text-sm font-semibold text-clip-text line-clamp-2 mb-1">
                      {videoInfo.title}
                    </p>
                    <div className="flex items-center gap-2">
                      <PlatformBadge platform={videoInfo.platform} size="sm" />
                      <span className="text-xs text-clip-muted">
                        {formatDuration(videoInfo.duration)}
                      </span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <p className="text-xs text-clip-muted mt-2">
                Supports YouTube, Twitch, TikTok, Instagram
              </p>
            </div>

            {/* Duration settings */}
            <div className="card">
              <label className="block text-sm font-semibold text-clip-text mb-4">
                <Clock className="w-4 h-4 inline mr-2 text-clip-violet" />
                Clip Duration
              </label>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs text-clip-muted mb-1">
                    <span>Min</span><span>{minDur}s</span>
                  </div>
                  <input
                    type="range" min={5} max={60} value={minDur}
                    onChange={e => setMinDur(+e.target.value)}
                    className="w-full accent-clip-purple"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs text-clip-muted mb-1">
                    <span>Max</span><span>{maxDur}s</span>
                  </div>
                  <input
                    type="range" min={30} max={180} value={maxDur}
                    onChange={e => setMaxDur(+e.target.value)}
                    className="w-full accent-clip-purple"
                  />
                </div>
              </div>
            </div>

            {/* Output platforms */}
            <div className="card">
              <label className="block text-sm font-semibold text-clip-text mb-3">
                <Globe className="w-4 h-4 inline mr-2 text-clip-violet" />
                Output Format
              </label>
              <div className="space-y-2">
                {PLATFORM_OUTPUTS.map(p => (
                  <button
                    key={p.id}
                    onClick={() => togglePlatform(p.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border text-sm transition-all duration-200 ${
                      selectedPlatforms.includes(p.id)
                        ? 'border-clip-purple bg-clip-purple/10 text-clip-text'
                        : 'border-clip-border bg-clip-surface text-clip-muted hover:border-clip-purple/40'
                    }`}
                  >
                    {selectedPlatforms.includes(p.id)
                      ? <CheckCircle className="w-4 h-4 text-clip-violet flex-shrink-0" />
                      : <div className="w-4 h-4 rounded-full border border-clip-border flex-shrink-0" />
                    }
                    <span className="flex-1 text-left">{p.label}</span>
                    <span className="text-xs text-clip-muted">{p.aspect}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Advanced */}
            <div className="card">
              <button
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="w-full flex items-center justify-between text-sm font-semibold text-clip-text"
              >
                <span>
                  <Sparkles className="w-4 h-4 inline mr-2 text-clip-violet" />
                  Advanced Options
                </span>
                {showAdvanced ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>
              <AnimatePresence>
                {showAdvanced && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-4 space-y-3"
                  >
                    <label className="flex items-center gap-3 cursor-pointer">
                      <div
                        onClick={() => setAddSubs(!addSubs)}
                        className={`w-10 h-6 rounded-full border-2 flex items-center transition-all duration-200 ${
                          addSubs ? 'border-clip-purple bg-clip-purple' : 'border-clip-border bg-clip-surface'
                        }`}
                      >
                        <div className={`w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${addSubs ? 'translate-x-4' : 'translate-x-0.5'}`} />
                      </div>
                      <span className="text-sm text-clip-muted">Auto-generate subtitles</span>
                    </label>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Generate button */}
            <button
              onClick={handleProcess}
              disabled={!url.trim()}
              className="btn-primary w-full justify-center py-4 text-base"
            >
              <Zap className="w-5 h-5" />
              Generate Viral Clips
            </button>
          </div>

          {/* ── Results Panel ── */}
          <div className="lg:col-span-2 space-y-6">
            {/* Analysis results */}
            {analysisResults.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="card"
              >
                <div className="flex items-center justify-between mb-4">
                  <h2 className="section-title text-lg">
                    <TrendingUp className="w-5 h-5 inline mr-2 text-clip-violet" />
                    Viral Moments Found
                  </h2>
                  <span className="badge badge-purple">{analysisResults.length} clips</span>
                </div>
                <div className="space-y-3">
                  {analysisResults.map((clip, i) => (
                    <motion.div
                      key={clip.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.08 }}
                      className="flex items-center gap-4 p-3 bg-clip-surface rounded-xl border border-clip-border hover:border-clip-purple/40 transition-all duration-200"
                    >
                      <div className="w-8 h-8 rounded-lg bg-clip-purple/20 border border-clip-purple/30 flex items-center justify-center text-sm font-bold text-clip-violet">
                        {i + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-medium text-clip-text">
                            {formatDuration(clip.start)} → {formatDuration(clip.end)}
                          </span>
                          <span className="text-xs text-clip-muted">({clip.duration}s)</span>
                        </div>
                        <ScoreMeter score={clip.viralScore} showLabel={false} />
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-bold text-clip-green">
                          {Math.round(clip.viralScore * 100)}%
                        </div>
                        <div className="text-xs text-clip-muted">viral score</div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Recent clips */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="section-title text-lg">
                  <Scissors className="w-5 h-5 inline mr-2 text-clip-violet" />
                  Recent Clips
                </h2>
                {recentClips.length > 0 && (
                  <a href="/clips" className="text-sm text-clip-violet hover:underline">
                    View all →
                  </a>
                )}
              </div>

              {recentClips.length === 0 ? (
                <div className="card flex flex-col items-center justify-center py-16 text-center">
                  <div className="w-16 h-16 rounded-2xl bg-clip-purple/10 border border-clip-purple/20 flex items-center justify-center mb-4">
                    <Play className="w-8 h-8 text-clip-violet opacity-60" />
                  </div>
                  <p className="text-clip-muted text-sm">No clips yet.</p>
                  <p className="text-clip-muted text-xs mt-1">
                    Paste a URL above and click &ldquo;Generate Viral Clips&rdquo;
                  </p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
                  {recentClips.map(clip => (
                    <ClipCard key={clip.id} clip={clip} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Processing modal */}
      {showModal && currentJob && (
        <ProcessingModal
          job={currentJob}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  )
}

function delay(ms: number) {
  return new Promise(r => setTimeout(r, ms))
}
