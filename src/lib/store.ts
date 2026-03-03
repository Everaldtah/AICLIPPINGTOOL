'use client'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { ViralClip, SocialAccount, ProcessingJob, VideoInfo } from './types'

interface AppState {
  clips: ViralClip[]
  jobs: ProcessingJob[]
  connectedAccounts: SocialAccount[]
  currentJob: ProcessingJob | null

  addClip: (clip: ViralClip) => void
  updateClip: (id: string, data: Partial<ViralClip>) => void
  removeClip: (id: string) => void
  setClips: (clips: ViralClip[]) => void

  addJob: (job: ProcessingJob) => void
  updateJob: (id: string, data: Partial<ProcessingJob>) => void
  setCurrentJob: (job: ProcessingJob | null) => void

  connectAccount: (account: SocialAccount) => void
  disconnectAccount: (platform: string) => void

  clearAll: () => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      clips: [],
      jobs: [],
      connectedAccounts: [],
      currentJob: null,

      addClip: (clip) => set((s) => ({ clips: [clip, ...s.clips] })),
      updateClip: (id, data) =>
        set((s) => ({
          clips: s.clips.map((c) => (c.id === id ? { ...c, ...data } : c)),
        })),
      removeClip: (id) =>
        set((s) => ({ clips: s.clips.filter((c) => c.id !== id) })),
      setClips: (clips) => set({ clips }),

      addJob: (job) => set((s) => ({ jobs: [job, ...s.jobs] })),
      updateJob: (id, data) =>
        set((s) => ({
          jobs: s.jobs.map((j) => (j.id === id ? { ...j, ...data } : j)),
        })),
      setCurrentJob: (job) => set({ currentJob: job }),

      connectAccount: (account) =>
        set((s) => ({
          connectedAccounts: [
            ...s.connectedAccounts.filter((a) => a.platform !== account.platform),
            account,
          ],
        })),
      disconnectAccount: (platform) =>
        set((s) => ({
          connectedAccounts: s.connectedAccounts.filter(
            (a) => a.platform !== platform
          ),
        })),

      clearAll: () => set({ clips: [], jobs: [], currentJob: null }),
    }),
    { name: 'aiclip-store' }
  )
)
