import { useState } from 'react'
import { Check, MessageSquare, X, Loader2 } from 'lucide-react'

export default function ApprovalBar({ onDecision, submitting }) {
  const [showFeedback, setShowFeedback] = useState(false)
  const [feedback, setFeedback] = useState('')

  const submit = (approved) => onDecision(approved, feedback)

  return (
    <div className="sticky bottom-0 z-20 bg-panel2 border-t border-line">
      <div className="px-6 py-4">
        {showFeedback ? (
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              autoFocus
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="What should change? e.g. swap day 3 for more hiking"
              disabled={submitting}
              className="flex-1 rounded-lg bg-panel border border-line px-4 py-2.5 text-sm text-ink placeholder:text-muted/60 outline-none focus:border-cyan/50 disabled:opacity-50"
            />
            <div className="flex gap-2">
              <button
                onClick={() => submit(false)}
                disabled={submitting || !feedback.trim()}
                className="inline-flex items-center gap-2 rounded-lg bg-cyan text-panel2 px-4 py-2.5 text-sm font-semibold hover:bg-cyan/90 transition-colors disabled:opacity-50"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />}
                Send feedback
              </button>
              <button
                onClick={() => setShowFeedback(false)}
                disabled={submitting}
                className="rounded-lg border border-line px-3 py-2.5 text-sm text-muted hover:text-ink transition-colors disabled:opacity-50"
                aria-label="Cancel"
              >
                <X className="h-4 w-4" strokeWidth={2} />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm text-muted">Take a look through the plan above — does it work for you?</p>
            <div className="flex gap-2 shrink-0">
              <button
                onClick={() => setShowFeedback(true)}
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line px-4 py-2.5 text-sm text-ink hover:border-cyan/50 hover:text-cyan transition-colors disabled:opacity-50"
              >
                <MessageSquare className="h-4 w-4" strokeWidth={1.75} />
                Request changes
              </button>
              <button
                onClick={() => submit(true)}
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-lg bg-cyan text-panel2 px-4 py-2.5 text-sm font-semibold hover:bg-cyan/90 transition-colors disabled:opacity-50"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />
                ) : (
                  <Check className="h-4 w-4" strokeWidth={2.25} />
                )}
                Approve itinerary
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
