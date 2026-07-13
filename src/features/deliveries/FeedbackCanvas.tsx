import { useState, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { DeliveryComment, DeliveryVersion } from '@/types'

interface FeedbackCanvasProps {
  version: DeliveryVersion
  comments: DeliveryComment[]
  canAddComment: boolean
  currentUserId: string
  currentUserName: string
  currentUserRole: 'agent' | 'client'
  onAddComment: (content: string, position: { x: number; y: number }) => void
  onResolve?: (commentId: string) => void
  onReply?: (commentId: string, content: string) => void
}

interface PendingPin {
  x: number
  y: number
}

export function FeedbackCanvas({
  version,
  comments,
  canAddComment,
  currentUserName,
  currentUserRole,
  onAddComment,
  onResolve,
  onReply,
}: FeedbackCanvasProps) {
  const isEn = localStorage.getItem('canvly-locale') === 'en'
  const containerRef = useRef<HTMLDivElement>(null)
  const [pending, setPending] = useState<PendingPin | null>(null)
  const [newText, setNewText] = useState('')
  const [activeComment, setActiveComment] = useState<string | null>(null)
  const [mode, setMode] = useState<'view' | 'pin'>('view')

  const positionedComments = comments.filter((c) => c.position !== null && !c.resolvedAt)

  const handleImageClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!canAddComment || mode !== 'pin') return
      const rect = containerRef.current!.getBoundingClientRect()
      const x = (e.clientX - rect.left) / rect.width
      const y = (e.clientY - rect.top) / rect.height
      setPending({ x, y })
      setActiveComment(null)
    },
    [canAddComment, mode]
  )

  const handleSubmit = () => {
    if (!pending || !newText.trim()) return
    onAddComment(newText.trim(), pending)
    setNewText('')
    setPending(null)
    setMode('view')
  }

  const cancelPending = () => {
    setPending(null)
    setNewText('')
    setMode('view')
  }

  return (
    <div className="space-y-3">
      {/* Toolbar */}
      {canAddComment && (
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMode(mode === 'pin' ? 'view' : 'pin')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              mode === 'pin'
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
            </svg>
            {mode === 'pin' ? (isEn ? 'Click on the image' : 'Hacé clic en la imagen') : (isEn ? 'Pin comment' : 'Anclar comentario')}
          </button>
          {mode === 'pin' && (
            <button onClick={cancelPending} className="text-sm text-gray-400 hover:text-gray-600">
              {isEn ? 'Cancel' : 'Cancelar'}
            </button>
          )}
          <span className="text-xs text-gray-400 ml-auto">
            {positionedComments.length} pin{positionedComments.length !== 1 ? 's' : ''}
          </span>
        </div>
      )}

      {/* Canvas */}
      <div
        ref={containerRef}
        className={`relative overflow-hidden rounded-xl border border-gray-200 bg-gray-900 ${
          mode === 'pin' ? 'cursor-crosshair' : 'cursor-default'
        }`}
        onClick={handleImageClick}
      >
        <img
          src={version.fileUrl}
          alt={version.fileName}
          className="block w-full object-contain max-h-[480px]"
          draggable={false}
        />

        {/* Positioned comment pins */}
        {positionedComments.map((comment, idx) => (
          <CommentPin
            key={comment.id}
            comment={comment}
            index={idx + 1}
            isActive={activeComment === comment.id}
            onActivate={() => setActiveComment(activeComment === comment.id ? null : comment.id)}
            onResolve={onResolve}
            onReply={onReply}
            canResolve={currentUserRole === 'agent'}
            currentUserName={currentUserName}
            isEn={isEn}
          />
        ))}

        {/* Pending pin */}
        {pending && (
          <div
            className="absolute z-30"
            style={{ left: `${pending.x * 100}%`, top: `${pending.y * 100}%`, transform: 'translate(-50%, -50%)' }}
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-500 text-white text-xs font-bold shadow-lg ring-2 ring-white"
            >
              ?
            </motion.div>
          </div>
        )}
      </div>

      {/* Comment input for pending pin */}
      <AnimatePresence>
        {pending && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            className="rounded-xl border border-amber-200 bg-amber-50 p-3 space-y-2"
          >
            <p className="text-xs font-medium text-amber-800">
              {isEn ? 'Comment pinned on the image' : 'Comentario anclado en la imagen'}
            </p>
            <textarea
              value={newText}
              onChange={(e) => setNewText(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit() } }}
              placeholder={isEn ? 'Describe the change at this point...' : 'Describí el cambio en este punto...'}
              rows={2}
              autoFocus
              className="w-full resize-none rounded-lg border border-amber-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400/30 focus:border-amber-400"
            />
            <div className="flex justify-end gap-2">
              <button onClick={cancelPending} className="rounded-lg px-3 py-1.5 text-sm text-gray-600 hover:bg-white focus:outline-none transition-colors">
                {isEn ? 'Cancel' : 'Cancelar'}
              </button>
              <button
                onClick={handleSubmit}
                disabled={!newText.trim()}
                className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors"
              >
                {isEn ? 'Post' : 'Publicar'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* General comments (no position) */}
      {comments.filter((c) => !c.position && !c.resolvedAt).length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">{isEn ? 'General comments' : 'Comentarios generales'}</p>
          {comments.filter((c) => !c.position && !c.resolvedAt).map((comment) => (
            <GeneralComment
              key={comment.id}
              comment={comment}
              canResolve={currentUserRole === 'agent' && !!onResolve}
              onResolve={onResolve}
              onReply={onReply}
              currentUserName={currentUserName}
              isEn={isEn}
            />
          ))}
        </div>
      )}
    </div>
  )
}

// ── Comment Pin ────────────────────────────────────────────────────────────────

interface CommentPinProps {
  comment: DeliveryComment
  index: number
  isActive: boolean
  onActivate: () => void
  onResolve?: (id: string) => void
  onReply?: (commentId: string, content: string) => void
  canResolve: boolean
  currentUserName: string
  isEn: boolean
}

function CommentPin({ comment, index, isActive, onActivate, onResolve, onReply, canResolve, currentUserName, isEn }: CommentPinProps) {
  const pos = comment.position!
  const [showReplyInput, setShowReplyInput] = useState(false)
  const [replyText, setReplyText] = useState('')
  // Flip the popup to the left side of the pin when it's positioned in the
  // right half of the image, so it doesn't overflow off the edge of the canvas.
  const flipLeft = pos.x > 0.55

  const submitReply = () => {
    if (!replyText.trim() || !onReply) return
    onReply(comment.id, replyText.trim())
    setReplyText('')
    setShowReplyInput(false)
  }

  return (
    <div
      className="absolute z-20"
      style={{ left: `${pos.x * 100}%`, top: `${pos.y * 100}%` }}
    >
      <button
        onClick={(e) => { e.stopPropagation(); onActivate() }}
        className={`flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-xs font-bold shadow-lg ring-2 ring-white transition-transform focus:outline-none ${
          isActive
            ? 'scale-125 bg-indigo-600 text-white'
            : 'bg-white text-indigo-700 hover:scale-110'
        }`}
        aria-label={isEn ? `Comment ${index}` : `Comentario ${index}`}
      >
        {index}
      </button>

      <AnimatePresence>
        {isActive && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 400, damping: 28 }}
            className={`absolute top-0 z-30 w-[min(16rem,80vw)] rounded-xl border border-gray-200 bg-white p-3 shadow-2xl ${
              flipLeft ? 'right-8' : 'left-8'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2 mb-1.5">
              <div className="flex items-center gap-1.5">
                <div className={`h-5 w-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white ${comment.authorRole === 'client' ? 'bg-purple-500' : 'bg-indigo-500'}`}>
                  {comment.authorName.charAt(0)}
                </div>
                <span className="text-xs font-semibold text-gray-800">{comment.authorName}</span>
              </div>
              {canResolve && onResolve && (
                <button
                  onClick={() => onResolve(comment.id)}
                  className="flex-shrink-0 rounded px-1.5 py-0.5 text-xs text-green-600 hover:bg-green-50 focus:outline-none transition-colors"
                >
                  {isEn ? '✓ Resolve' : '✓ Resolver'}
                </button>
              )}
            </div>
            <p className="text-sm text-gray-700 leading-snug">{comment.content}</p>

            {/* Replies */}
            {comment.replies.length > 0 && (
              <div className="mt-2 space-y-1.5 border-t border-gray-100 pt-2">
                {comment.replies.map((r) => (
                  <div key={r.id} className="flex gap-1.5">
                    <div className={`mt-0.5 h-4 w-4 flex-shrink-0 rounded-full flex items-center justify-center text-[9px] font-bold text-white ${r.authorRole === 'client' ? 'bg-purple-400' : 'bg-indigo-400'}`}>
                      {r.authorName.charAt(0)}
                    </div>
                    <div>
                      <span className="text-xs font-medium text-gray-700">{r.authorName}: </span>
                      <span className="text-xs text-gray-600">{r.content}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Reply action */}
            {onReply && (
              <div className="mt-2 border-t border-gray-100 pt-2">
                {!showReplyInput ? (
                  <button
                    onClick={() => setShowReplyInput(true)}
                    className="text-xs text-indigo-600 hover:text-indigo-800 focus:outline-none"
                  >
                    {isEn ? 'Reply' : 'Responder'}
                  </button>
                ) : (
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder={isEn ? `Reply as ${currentUserName}...` : `Responder como ${currentUserName}...`}
                      autoFocus
                      onKeyDown={(e) => { if (e.key === 'Enter') submitReply() }}
                      className="min-w-0 flex-1 rounded-lg border border-gray-300 px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                    />
                    <button
                      onClick={submitReply}
                      disabled={!replyText.trim()}
                      className="flex-shrink-0 rounded-lg bg-indigo-600 px-2 py-1 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-40 focus:outline-none transition-colors"
                    >
                      {isEn ? 'Send' : 'Enviar'}
                    </button>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ── General Comment ────────────────────────────────────────────────────────────

function GeneralComment({
  comment, canResolve, onResolve, onReply, currentUserName, isEn,
}: {
  comment: DeliveryComment
  canResolve: boolean
  onResolve?: (id: string) => void
  onReply?: (commentId: string, content: string) => void
  currentUserName: string
  isEn: boolean
}) {
  const [showReplyInput, setShowReplyInput] = useState(false)
  const [replyText, setReplyText] = useState('')
  const locale = isEn ? 'en-US' : 'es-AR'

  const submitReply = () => {
    if (!replyText.trim() || !onReply) return
    onReply(comment.id, replyText.trim())
    setReplyText('')
    setShowReplyInput(false)
  }

  return (
    <div className="rounded-xl border border-gray-100 bg-gray-50 p-3 space-y-2">
      <div className="flex items-start gap-2">
        <div className={`mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white ${comment.authorRole === 'client' ? 'bg-purple-500' : 'bg-indigo-500'}`}>
          {comment.authorName.charAt(0)}
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-800">{comment.authorName}</span>
            <span className="text-xs text-gray-400">{new Date(comment.createdAt).toLocaleDateString(locale)}</span>
          </div>
          <p className="mt-0.5 text-sm text-gray-700 leading-snug">{comment.content}</p>
        </div>
      </div>

      {comment.replies.map((r) => (
        <div key={r.id} className="ml-8 flex gap-2">
          <div className={`mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white ${r.authorRole === 'client' ? 'bg-purple-400' : 'bg-indigo-400'}`}>
            {r.authorName.charAt(0)}
          </div>
          <div>
            <span className="text-xs font-semibold text-gray-700">{r.authorName}: </span>
            <span className="text-xs text-gray-600">{r.content}</span>
          </div>
        </div>
      ))}

      <div className="ml-8 flex items-center gap-2">
        {onReply && (
          <button
            onClick={() => setShowReplyInput((v) => !v)}
            className="text-xs text-indigo-600 hover:text-indigo-800 focus:outline-none"
          >
            {isEn ? 'Reply' : 'Responder'}
          </button>
        )}
        {canResolve && onResolve && (
          <button
            onClick={() => onResolve(comment.id)}
            className="text-xs text-green-600 hover:text-green-800 focus:outline-none"
          >
            {isEn ? '✓ Resolve' : '✓ Resolver'}
          </button>
        )}
      </div>

      <AnimatePresence>
        {showReplyInput && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="ml-8 overflow-hidden"
          >
            <div className="flex gap-2 pt-1">
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder={isEn ? `Reply as ${currentUserName}...` : `Responder como ${currentUserName}...`}
                className="flex-1 rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                onKeyDown={(e) => { if (e.key === 'Enter') submitReply() }}
              />
              <button
                onClick={submitReply}
                disabled={!replyText.trim()}
                className="rounded-lg bg-indigo-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-40 focus:outline-none transition-colors"
              >
                {isEn ? 'Send' : 'Enviar'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
