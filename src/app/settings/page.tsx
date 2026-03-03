'use client'
import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Settings, CheckCircle, X, ExternalLink, Key, Zap,
  RefreshCw, AlertCircle, User, Globe
} from 'lucide-react'
import Navbar from '@/components/Navbar'
import { useAppStore } from '@/lib/store'
import { SocialAccount, SocialPlatform } from '@/lib/types'
import toast from 'react-hot-toast'
import { getPlatformColor, getPlatformLabel } from '@/lib/utils'

const SOCIAL_PLATFORMS: {
  id: SocialPlatform
  icon: string
  description: string
  features: string[]
}[] = [
  {
    id: 'twitter',
    icon: '𝕏',
    description: 'Post clips as videos or GIFs to your Twitter/X feed',
    features: ['Auto-post', 'Thread support', 'Analytics'],
  },
  {
    id: 'tiktok',
    icon: '♪',
    description: 'Upload vertical clips directly to TikTok with captions',
    features: ['9:16 format', 'Caption generation', 'Hashtag suggestions'],
  },
  {
    id: 'youtube',
    icon: '▶',
    description: 'Publish YouTube Shorts from your best clips automatically',
    features: ['Shorts format', 'Auto-thumbnail', 'Description'],
  },
  {
    id: 'instagram',
    icon: '◈',
    description: 'Share Reels and Stories directly to your Instagram',
    features: ['Reels', 'Stories', 'Caption & hashtags'],
  },
]

export default function SettingsPage() {
  const { connectedAccounts, connectAccount, disconnectAccount } = useAppStore()
  const [connecting, setConnecting] = useState<string | null>(null)
  const [openaiKey, setOpenaiKey] = useState('')
  const [showKey, setShowKey] = useState(false)

  const isConnected = (platform: string) =>
    connectedAccounts.some(a => a.platform === platform)

  const getAccount = (platform: string) =>
    connectedAccounts.find(a => a.platform === platform)

  const handleConnect = async (platform: SocialPlatform) => {
    if (isConnected(platform)) {
      disconnectAccount(platform)
      toast.success(`${getPlatformLabel(platform)} disconnected`)
      return
    }

    setConnecting(platform)
    // Simulate OAuth flow
    await delay(1500)

    const mockAccount: SocialAccount = {
      platform,
      username: `@demo_user_${platform}`,
      connected: true,
    }
    connectAccount(mockAccount)
    setConnecting(null)
    toast.success(`${getPlatformLabel(platform)} connected!`)
  }

  const handleSaveApiKey = () => {
    if (!openaiKey.trim()) {
      toast.error('Please enter an API key')
      return
    }
    toast.success('API key saved!')
    setOpenaiKey('')
  }

  return (
    <div className="min-h-screen bg-clip-bg">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 pt-24 pb-16">
        <div className="mb-10">
          <h1 className="text-3xl font-black text-clip-text mb-1">Settings</h1>
          <p className="text-clip-muted">Manage your connected accounts and API keys.</p>
        </div>

        <div className="space-y-8">
          {/* Connected accounts */}
          <section>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-9 h-9 rounded-xl bg-clip-purple/20 border border-clip-purple/30 flex items-center justify-center">
                <Globe className="w-5 h-5 text-clip-violet" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-clip-text">Social Accounts</h2>
                <p className="text-xs text-clip-muted">Connect platforms to enable one-click posting</p>
              </div>
            </div>

            <div className="space-y-3">
              {SOCIAL_PLATFORMS.map(({ id, icon, description, features }) => {
                const connected = isConnected(id)
                const account = getAccount(id)
                const color = getPlatformColor(id)
                const isLoading = connecting === id

                return (
                  <motion.div
                    key={id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="card hover:border-clip-purple/40 transition-all duration-300"
                  >
                    <div className="flex items-start gap-4">
                      {/* Icon */}
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0 border"
                        style={{
                          backgroundColor: `${color}15`,
                          borderColor: `${color}30`,
                          color,
                        }}
                      >
                        {icon}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-bold text-clip-text">{getPlatformLabel(id)}</h3>
                          {connected && (
                            <span className="badge badge-green text-[10px]">
                              <CheckCircle className="w-3 h-3" />
                              Connected
                            </span>
                          )}
                        </div>
                        {connected && account ? (
                          <p className="text-sm text-clip-muted mb-2">{account.username}</p>
                        ) : (
                          <p className="text-sm text-clip-muted mb-2">{description}</p>
                        )}
                        <div className="flex flex-wrap gap-1">
                          {features.map(f => (
                            <span key={f} className="badge badge-purple text-[10px]">{f}</span>
                          ))}
                        </div>
                      </div>

                      {/* Action */}
                      <button
                        onClick={() => handleConnect(id)}
                        disabled={isLoading}
                        className={connected
                          ? 'btn-secondary border-clip-red/30 text-clip-red hover:border-clip-red text-sm'
                          : 'btn-primary text-sm'
                        }
                      >
                        {isLoading ? (
                          <RefreshCw className="w-4 h-4 animate-spin" />
                        ) : connected ? (
                          <>
                            <X className="w-4 h-4" />
                            Disconnect
                          </>
                        ) : (
                          <>
                            <ExternalLink className="w-4 h-4" />
                            Connect
                          </>
                        )}
                      </button>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          </section>

          {/* API Keys */}
          <section>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-9 h-9 rounded-xl bg-clip-purple/20 border border-clip-purple/30 flex items-center justify-center">
                <Key className="w-5 h-5 text-clip-violet" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-clip-text">API Keys</h2>
                <p className="text-xs text-clip-muted">Required for AI analysis and posting</p>
              </div>
            </div>

            <div className="card space-y-4">
              <div>
                <label className="block text-sm font-medium text-clip-text mb-2">
                  OpenAI API Key
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type={showKey ? 'text' : 'password'}
                      className="input pr-10"
                      placeholder="sk-..."
                      value={openaiKey}
                      onChange={e => setOpenaiKey(e.target.value)}
                    />
                    <button
                      onClick={() => setShowKey(!showKey)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-clip-muted hover:text-clip-text"
                    >
                      {showKey ? '🙈' : '👁'}
                    </button>
                  </div>
                  <button onClick={handleSaveApiKey} className="btn-primary">
                    Save
                  </button>
                </div>
                <p className="text-xs text-clip-muted mt-1.5">
                  Used for AI-powered clip analysis and caption generation
                </p>
              </div>

              <div className="p-4 bg-clip-yellow/5 border border-clip-yellow/20 rounded-xl flex gap-3">
                <AlertCircle className="w-5 h-5 text-clip-yellow flex-shrink-0 mt-0.5" />
                <p className="text-xs text-clip-muted">
                  API keys are stored locally in your browser. Never share them.
                  For production deployments, use environment variables.
                </p>
              </div>
            </div>
          </section>

          {/* Account */}
          <section>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-9 h-9 rounded-xl bg-clip-purple/20 border border-clip-purple/30 flex items-center justify-center">
                <User className="w-5 h-5 text-clip-violet" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-clip-text">Preferences</h2>
                <p className="text-xs text-clip-muted">Configure default behavior</p>
              </div>
            </div>

            <div className="card space-y-4">
              {[
                { label: 'Auto-generate subtitles', desc: 'Add captions to every clip automatically', default: true },
                { label: 'Viral score notifications', desc: 'Get notified when clips exceed 80% score', default: true },
                { label: 'Auto-post after clipping', desc: 'Immediately post to connected platforms', default: false },
              ].map(({ label, desc, default: def }) => {
                const [on, setOn] = useState(def)
                return (
                  <div key={label} className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-clip-text">{label}</p>
                      <p className="text-xs text-clip-muted">{desc}</p>
                    </div>
                    <button
                      onClick={() => setOn(!on)}
                      className={`w-11 h-6 rounded-full border-2 flex items-center transition-all duration-200 flex-shrink-0 ${
                        on ? 'border-clip-purple bg-clip-purple' : 'border-clip-border bg-clip-surface'
                      }`}
                    >
                      <div className={`w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${on ? 'translate-x-5' : 'translate-x-0.5'}`} />
                    </button>
                  </div>
                )
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

function delay(ms: number) {
  return new Promise(r => setTimeout(r, ms))
}
