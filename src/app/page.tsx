'use client'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  Scissors, Zap, Share2, TrendingUp, Play, ArrowRight,
  CheckCircle, Youtube, Globe, Star, Users, Sparkles, Clock
} from 'lucide-react'

const FEATURES = [
  {
    icon: Zap,
    title: 'AI Viral Detection',
    desc: 'Our AI analyzes audio peaks, visual changes, speech sentiment, and engagement patterns to pinpoint your best moments.',
    color: 'text-clip-yellow',
    bg: 'bg-clip-yellow/10',
    border: 'border-clip-yellow/20',
  },
  {
    icon: Scissors,
    title: 'Smart Clip Generation',
    desc: 'Automatically generate clips formatted for TikTok (9:16), YouTube Shorts, Instagram Reels, and Twitter.',
    color: 'text-clip-violet',
    bg: 'bg-clip-purple/10',
    border: 'border-clip-purple/20',
  },
  {
    icon: Share2,
    title: 'One-Click Posting',
    desc: 'Connect your social accounts and post to multiple platforms simultaneously with AI-generated captions.',
    color: 'text-clip-cyan',
    bg: 'bg-clip-cyan/10',
    border: 'border-clip-cyan/20',
  },
  {
    icon: TrendingUp,
    title: 'Analytics & Insights',
    desc: 'Track performance across platforms and learn which clip types drive the most engagement.',
    color: 'text-clip-green',
    bg: 'bg-clip-green/10',
    border: 'border-clip-green/20',
  },
]

const PLATFORMS = [
  { name: 'YouTube', color: '#FF0000', icon: '▶' },
  { name: 'TikTok', color: '#00f2ea', icon: '♪' },
  { name: 'Instagram', color: '#E1306C', icon: '◈' },
  { name: 'Twitter/X', color: '#1DA1F2', icon: '𝕏' },
  { name: 'Twitch', color: '#9147FF', icon: '⬡' },
]

const STEPS = [
  { n: '01', title: 'Paste any URL', desc: 'YouTube, Twitch, TikTok, Instagram — just paste the link.' },
  { n: '02', title: 'AI analyzes your video', desc: 'Our model scores every second for viral potential using multi-modal analysis.' },
  { n: '03', title: 'Review & export clips', desc: 'Pick your clips, choose platforms, edit captions — then post.' },
]

const STATS = [
  { icon: Users, value: '50K+', label: 'Creators' },
  { icon: Play, value: '2M+', label: 'Clips Generated' },
  { icon: TrendingUp, value: '3.8×', label: 'Avg. Engagement Boost' },
  { icon: Clock, value: '94%', label: 'Time Saved' },
]

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 },
}

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-clip-bg overflow-x-hidden">
      {/* ── Navbar ── */}
      <nav className="fixed top-0 inset-x-0 z-50 h-16 bg-clip-bg/80 backdrop-blur-xl border-b border-clip-border">
        <div className="max-w-7xl mx-auto px-4 h-full flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-purple flex items-center justify-center">
              <Scissors className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold">
              <span className="gradient-text">Clip</span>
              <span className="text-clip-text">AI</span>
            </span>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm text-clip-muted">
            <a href="#features" className="hover:text-clip-text transition-colors">Features</a>
            <a href="#how" className="hover:text-clip-text transition-colors">How it works</a>
            <a href="#platforms" className="hover:text-clip-text transition-colors">Platforms</a>
          </div>
          <Link href="/dashboard" className="btn-primary text-sm">
            <Zap className="w-4 h-4" />
            Get Started Free
          </Link>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="relative pt-32 pb-24 px-4 bg-grid">
        {/* Orbs */}
        <div className="orb orb-purple w-[500px] h-[500px] top-0 left-1/4 opacity-40" />
        <div className="orb orb-indigo w-[300px] h-[300px] top-40 right-1/4 opacity-30" />
        <div className="orb orb-cyan w-[200px] h-[200px] bottom-0 left-1/3 opacity-20" />

        <div className="relative max-w-5xl mx-auto text-center">
          <motion.div {...fadeUp} className="mb-6">
            <span className="badge badge-purple text-sm px-4 py-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              AI-Powered Video Clipping
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl md:text-7xl font-black tracking-tight mb-6 leading-tight"
          >
            Turn any video into{' '}
            <span className="gradient-text">viral clips</span>
            <br />in seconds
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-xl text-clip-muted max-w-2xl mx-auto mb-10"
          >
            ClipAI uses multi-modal AI to automatically find your most engaging moments,
            generate short-form clips, and post them across all your social platforms.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Link href="/dashboard" className="btn-primary text-base px-8 py-3.5">
              <Zap className="w-5 h-5" />
              Start Clipping Free
            </Link>
            <a href="#how" className="btn-secondary text-base px-8 py-3.5">
              <Play className="w-5 h-5" />
              See How it Works
            </a>
          </motion.div>

          {/* Trust */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="mt-6 text-sm text-clip-muted"
          >
            No credit card required · Free tier available · 2M+ clips generated
          </motion.p>
        </div>

        {/* Demo card */}
        <motion.div
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="relative max-w-3xl mx-auto mt-16"
        >
          <div className="card border-clip-purple/40 shadow-glow-purple overflow-hidden">
            {/* Browser bar */}
            <div className="flex items-center gap-2 pb-4 border-b border-clip-border mb-4">
              <div className="w-3 h-3 rounded-full bg-clip-red/70" />
              <div className="w-3 h-3 rounded-full bg-clip-yellow/70" />
              <div className="w-3 h-3 rounded-full bg-clip-green/70" />
              <div className="flex-1 bg-clip-surface rounded-lg px-4 py-1.5 text-xs text-clip-muted font-mono ml-2">
                app.clipai.io/dashboard
              </div>
            </div>
            {/* Mock clips grid */}
            <div className="grid grid-cols-3 gap-3">
              {[0.92, 0.78, 0.85].map((score, i) => (
                <div key={i} className="bg-clip-surface rounded-xl overflow-hidden">
                  <div className="aspect-video bg-gradient-to-br from-clip-purple/30 to-clip-indigo/20 flex items-center justify-center">
                    <Play className="w-8 h-8 text-clip-violet opacity-60" />
                  </div>
                  <div className="p-2">
                    <div className="h-1 bg-clip-surface rounded-full overflow-hidden mb-1">
                      <div
                        className="h-full rounded-full bg-gradient-purple"
                        style={{ width: `${score * 100}%` }}
                      />
                    </div>
                    <p className="text-[10px] text-clip-muted">{Math.round(score * 100)}% viral</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          {/* Glow under */}
          <div className="absolute inset-0 -z-10 bg-gradient-glow blur-3xl opacity-40" />
        </motion.div>
      </section>

      {/* ── Stats ── */}
      <section className="py-12 border-y border-clip-border">
        <div className="max-w-5xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-6">
          {STATS.map(({ icon: Icon, value, label }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="text-center"
            >
              <div className="w-10 h-10 rounded-xl bg-clip-purple/20 border border-clip-purple/30 flex items-center justify-center mx-auto mb-2">
                <Icon className="w-5 h-5 text-clip-violet" />
              </div>
              <p className="text-3xl font-black gradient-text">{value}</p>
              <p className="text-sm text-clip-muted">{label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" className="py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black mb-4">
              Everything you need to go <span className="gradient-text">viral</span>
            </h2>
            <p className="text-clip-muted text-lg max-w-xl mx-auto">
              ClipAI handles the entire workflow — from downloading to posting — so you can focus on making great content.
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {FEATURES.map(({ icon: Icon, title, desc, color, bg, border }, i) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={`card hover:shadow-glow-sm transition-all duration-300 border ${border}`}
              >
                <div className={`w-12 h-12 rounded-xl ${bg} border ${border} flex items-center justify-center mb-4`}>
                  <Icon className={`w-6 h-6 ${color}`} />
                </div>
                <h3 className="text-lg font-bold text-clip-text mb-2">{title}</h3>
                <p className="text-clip-muted text-sm leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section id="how" className="py-24 px-4 bg-clip-surface">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black mb-4">How it works</h2>
            <p className="text-clip-muted text-lg">Three simple steps to your next viral clip.</p>
          </div>
          <div className="space-y-8">
            {STEPS.map(({ n, title, desc }, i) => (
              <motion.div
                key={n}
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="flex items-start gap-6 card-glow"
              >
                <div className="text-4xl font-black gradient-text font-mono flex-shrink-0 w-14">
                  {n}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-clip-text mb-1">{title}</h3>
                  <p className="text-clip-muted">{desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Platforms ── */}
      <section id="platforms" className="py-24 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-black mb-4">
            Works with all major <span className="gradient-text">platforms</span>
          </h2>
          <p className="text-clip-muted text-lg mb-12">
            Download from any source. Post to every destination.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            {PLATFORMS.map(({ name, color, icon }) => (
              <div
                key={name}
                className="flex items-center gap-3 px-6 py-3 rounded-2xl border card hover:shadow-glow-sm transition-all duration-300"
                style={{ borderColor: `${color}40`, backgroundColor: `${color}10` }}
              >
                <span className="text-xl">{icon}</span>
                <span className="font-semibold" style={{ color }}>{name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-24 px-4 relative">
        <div className="orb orb-purple w-[600px] h-[300px] top-0 left-1/2 -translate-x-1/2 opacity-20" />
        <div className="max-w-2xl mx-auto text-center relative">
          <div className="card border-clip-purple/40 shadow-glow-purple p-12">
            <Sparkles className="w-12 h-12 text-clip-violet mx-auto mb-4" />
            <h2 className="text-4xl font-black mb-4">
              Ready to go <span className="gradient-text">viral?</span>
            </h2>
            <p className="text-clip-muted text-lg mb-8">
              Join thousands of creators already using ClipAI to grow their audience.
            </p>
            <Link href="/dashboard" className="btn-primary text-base px-10 py-4 mx-auto">
              <Zap className="w-5 h-5" />
              Start for Free
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-clip-border py-8 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Scissors className="w-5 h-5 text-clip-violet" />
            <span className="font-bold gradient-text">ClipAI</span>
          </div>
          <p className="text-clip-muted text-sm">
            © {new Date().getFullYear()} ClipAI · AI-powered video clipping
          </p>
          <div className="flex gap-4 text-sm text-clip-muted">
            <Link href="/dashboard" className="hover:text-clip-text transition-colors">Dashboard</Link>
            <Link href="/clips" className="hover:text-clip-text transition-colors">Clips</Link>
            <Link href="/settings" className="hover:text-clip-text transition-colors">Settings</Link>
          </div>
        </div>
      </footer>
    </main>
  )
}
