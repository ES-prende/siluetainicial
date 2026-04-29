'use client'
import { useState } from 'react'

interface Comment {
  id:        string
  content:   string
  createdAt: string
  user: { id: string; firstName: string | null }
}

interface CommentThreadProps {
  shareId:         string
  initialComments: Comment[]
  onNewComment?:   () => void
}

export function CommentThread({ shareId, initialComments, onNewComment }: CommentThreadProps) {
  const [comments, setComments] = useState<Comment[]>(initialComments)
  const [text,     setText]     = useState('')
  const [posting,  setPosting]  = useState(false)
  const [loaded,   setLoaded]   = useState(false)

  const loadAll = async () => {
    const res = await fetch(`/api/social/${shareId}/comments`)
    const data = await res.json()
    setComments(data.comments ?? [])
    setLoaded(true)
  }

  const post = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    setPosting(true)
    try {
      const res = await fetch(`/api/social/${shareId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: text }),
      })
      const data = await res.json()
      if (data.comment) {
        setComments(prev => [...prev, data.comment])
        setText('')
        onNewComment?.()
      }
    } finally {
      setPosting(false)
    }
  }

  return (
    <div className="space-y-3">
      {/* Comment list */}
      <div className="space-y-2 max-h-40 overflow-y-auto">
        {comments.map(c => (
          <div key={c.id} className="flex gap-2">
            <span className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-[10px] font-bold shrink-0">
              {c.user.firstName?.[0]?.toUpperCase() ?? '?'}
            </span>
            <div>
              <span className="text-xs font-bold mr-1.5">{c.user.firstName ?? 'User'}</span>
              <span className="text-xs text-gray-700">{c.content}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Load all */}
      {!loaded && comments.length > 0 && (
        <button onClick={loadAll}
          className="text-xs text-gray-400 hover:text-black transition-colors">
          Load all comments →
        </button>
      )}

      {/* New comment */}
      <form onSubmit={post} className="flex gap-2">
        <input
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Add a comment…"
          className="flex-1 border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:border-black"
        />
        <button type="submit" disabled={posting || !text.trim()}
          className="px-3 py-1.5 bg-black text-white text-xs rounded-xl font-bold disabled:opacity-40 hover:opacity-90">
          {posting ? '…' : 'Post'}
        </button>
      </form>
    </div>
  )
}
