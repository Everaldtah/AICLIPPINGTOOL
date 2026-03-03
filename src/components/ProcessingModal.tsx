'use client'
import { ProcessingJob } from '@/lib/types'
import { X, CheckCircle, AlertCircle, Loader2 } from 'lucide-react'

interface Props {
  job: ProcessingJob
  onClose: () => void
}

const STEPS = ['downloading', 'analyzing', 'clipping', 'done']

const STEP_LABELS: Record<string, string> = {
  downloading: 'Downloading video',
  analyzing: 'AI viral analysis',
  clipping: 'Generating clips',
  done: 'Complete',
}

export default function ProcessingModal({ job, onClose }: Props) {
  const isError = job.status === 'error'
  const isDone = job.status === 'done'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-clip-bg/80 backdrop-blur-sm" onClick={isDone || isError ? onClose : undefined} />
      <div className="relative w-full max-w-md card border-clip-purple/30 shadow-glow-purple">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-clip-text">
            {isError ? 'Processing Failed' : isDone ? 'Clips Ready!' : 'Processing Video'}
          </h3>
          {(isDone || isError) && (
            <button onClick={onClose} className="btn-ghost p-1.5">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Status icon */}
        <div className="flex justify-center mb-6">
          {isError ? (
            <AlertCircle className="w-16 h-16 text-clip-red" />
          ) : isDone ? (
            <CheckCircle className="w-16 h-16 text-clip-green" />
          ) : (
            <div className="relative">
              <div className="w-16 h-16 rounded-full border-4 border-clip-purple/30 border-t-clip-purple animate-spin" />
            </div>
          )}
        </div>

        {/* Steps */}
        {!isError && (
          <div className="space-y-3 mb-6">
            {STEPS.filter(s => s !== 'done').map((step, i) => {
              const currentIdx = STEPS.indexOf(job.status)
              const stepIdx = STEPS.indexOf(step)
              const isActive = job.status === step
              const isDoneStep = currentIdx > stepIdx || job.status === 'done'

              return (
                <div key={step} className="flex items-center gap-3">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 transition-all duration-300 ${
                      isDoneStep
                        ? 'bg-clip-green text-white'
                        : isActive
                        ? 'bg-clip-purple text-white animate-pulse'
                        : 'bg-clip-surface text-clip-muted border border-clip-border'
                    }`}
                  >
                    {isDoneStep ? '✓' : i + 1}
                  </div>
                  <div className="flex-1">
                    <p className={`text-sm font-medium ${isActive ? 'text-clip-text' : isDoneStep ? 'text-clip-green' : 'text-clip-muted'}`}>
                      {STEP_LABELS[step]}
                    </p>
                    {isActive && (
                      <div className="progress-bar mt-1">
                        <div
                          className="progress-fill"
                          style={{ width: `${job.progress}%` }}
                        />
                      </div>
                    )}
                  </div>
                  {isActive && <Loader2 className="w-4 h-4 text-clip-purple animate-spin flex-shrink-0" />}
                </div>
              )
            })}
          </div>
        )}

        {/* Error */}
        {isError && (
          <div className="bg-clip-red/10 border border-clip-red/30 rounded-xl p-4 mb-6">
            <p className="text-sm text-clip-red">{job.error ?? 'Something went wrong'}</p>
          </div>
        )}

        {/* Step info */}
        {!isError && !isDone && (
          <p className="text-center text-xs text-clip-muted">{job.step}</p>
        )}

        {/* Done summary */}
        {isDone && job.clips && (
          <p className="text-center text-sm text-clip-green font-medium mb-4">
            {job.clips.length} viral clip{job.clips.length !== 1 ? 's' : ''} generated!
          </p>
        )}

        {(isDone || isError) && (
          <button onClick={onClose} className="btn-primary w-full justify-center">
            {isDone ? 'View Clips' : 'Try Again'}
          </button>
        )}
      </div>
    </div>
  )
}
