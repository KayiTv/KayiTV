'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import {
  MessageSquare, ThumbsUp, Reply, Trash2, Edit3,
  Lock, Loader2, ChevronDown, Send, X, Check
} from 'lucide-react'
import {
  getComments, postComment, deleteComment,
  likeComment, editComment, timeAgo
} from '@/lib/social-api'
import type { Comment, AuthUser } from '@/lib/types'

interface CommentsSectionProps {
  seriesName: string
  episodeId?: string
  user: AuthUser | null
  isDark: boolean
  onLoginRequired: () => void
}

export function CommentsSection({
  seriesName, episodeId, user, isDark, onLoginRequired
}: CommentsSectionProps) {
  const [comments, setComments] = useState<Comment[]>([])
  const [total, setTotal] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [newText, setNewText] = useState('')
  const [posting, setPosting] = useState(false)
  const [postError, setPostError] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const accent = isDark ? '#c9a84c' : '#b8860b'
  const textPrimary = isDark ? '#e8eaf0' : '#1a1208'
  const textMuted = isDark ? '#7a8299' : '#6b5a3a'
  const cardBg = isDark ? '#0c1121' : '#ffffff'
  const border = isDark ? '#1e2640' : '#d6cdb8'
  const inputBg = isDark ? '#141b2d' : '#f4f1eb'

  const load = useCallback(async (p: number, append = false) => {
    if (p === 1) setLoading(true); else setLoadingMore(true)
    const res = await getComments(seriesName, episodeId, user?.id, p)
    if (append) setComments((prev) => [...prev, ...res.comments])
    else setComments(res.comments)
    setTotal(res.total)
    setHasMore(res.hasMore)
    setPage(p)
    setLoading(false)
    setLoadingMore(false)
  }, [seriesName, episodeId, user?.id])

  useEffect(() => { load(1) }, [load])

  const handlePost = async () => {
    if (!user) { onLoginRequired(); return }
    if (!newText.trim()) return
    setPosting(true)
    setPostError('')
    const res = await postComment(seriesName, newText, {
      id: user.id, username: user.username,
      displayName: user.displayName, avatarEmoji: user.avatarEmoji, avatarUrl: user.avatarUrl
    }, episodeId)
    setPosting(false)
    if (res.success && res.data) {
      setComments((prev) => [{ ...res.data!, replies: [] }, ...prev])
      setTotal((t) => t + 1)
      setNewText('')
    } else {
      setPostError(res.error || 'Failed to post')
    }
  }

  const handleDelete = async (commentId: string) => {
    if (!user) return
    await deleteComment(commentId, user.id)
    setComments((prev) => prev.filter((c) => c.id !== commentId))
    setTotal((t) => Math.max(0, t - 1))
  }

  const handleLike = async (commentId: string) => {
    if (!user) { onLoginRequired(); return }
    const res = await likeComment(commentId, user.id)
    if (res.success && res.data) {
      setComments((prev) => prev.map((c) =>
        c.id === commentId
          ? { ...c, likes: res.data!.likes, userLiked: res.data!.userLiked }
          : { ...c, replies: c.replies?.map((r) =>
              r.id === commentId ? { ...r, likes: res.data!.likes, userLiked: res.data!.userLiked } : r
            ) }
      ))
    }
  }

  const handleReply = (comment: Comment, replyText: string) => {
    if (!user) { onLoginRequired(); return Promise.resolve() }
    return postComment(seriesName, replyText, {
      id: user.id, username: user.username,
      displayName: user.displayName, avatarEmoji: user.avatarEmoji, avatarUrl: user.avatarUrl
    }, episodeId, comment.id).then((res) => {
      if (res.success && res.data) {
        setComments((prev) => prev.map((c) =>
          c.id === comment.id
            ? { ...c, replies: [...(c.replies || []), res.data!] }
            : c
        ))
      }
    })
  }

  const handleEdit = async (commentId: string, newText: string) => {
    if (!user) return
    const res = await editComment(commentId, user.id, newText)
    if (res.success && res.data) {
      setComments((prev) => prev.map((c) =>
        c.id === commentId ? { ...c, ...res.data } : c
      ))
    }
  }

  return (
    <div className="mt-2">
      {/* Header */}
      <div className="mb-5 flex items-center gap-3">
        <div className="h-5 w-1 rounded-full" style={{ background: accent }} />
        <h3 className="flex items-center gap-2 text-lg font-bold" style={{ color: textPrimary, fontFamily: 'var(--font-cinzel)' }}>
          <MessageSquare size={18} />
          {episodeId ? 'Episode Discussion' : 'Series Reviews'}
          {total > 0 && <span className="text-sm font-normal" style={{ color: textMuted }}>({total})</span>}
        </h3>
      </div>

      {/* Compose */}
      <div className="mb-6 rounded-2xl p-4" style={{ background: cardBg, border: `1px solid ${border}` }}>
        {!user ? (
          <button
            onClick={onLoginRequired}
            className="flex w-full items-center justify-center gap-2 rounded-xl py-4 text-sm font-semibold transition-all hover:scale-[1.01]"
            style={{ background: inputBg, color: textMuted, border: `1px dashed ${border}` }}
          >
            <Lock size={15} style={{ color: accent }} />
            Sign in to join the discussion
          </button>
        ) : (
          <div className="flex gap-3">
            <Avatar user={user} size={36} />
            <div className="flex-1">
              <textarea
                ref={textareaRef}
                value={newText}
                onChange={(e) => setNewText(e.target.value)}
                placeholder={`Share your thoughts about this ${episodeId ? 'episode' : 'series'}...`}
                rows={3}
                maxLength={1000}
                className="w-full resize-none rounded-xl p-3 text-sm outline-none"
                style={{ background: inputBg, color: textPrimary, border: `1px solid ${border}` }}
                onKeyDown={(e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handlePost() }}
              />
              {postError && <p className="mt-1 text-xs" style={{ color: '#ef4444' }}>{postError}</p>}
              <div className="mt-2 flex items-center justify-between">
                <span className="text-[11px]" style={{ color: newText.length > 900 ? '#ef4444' : textMuted }}>
                  {newText.length}/1000
                </span>
                <div className="flex items-center gap-2">
                  <span className="hidden text-[11px] sm:block" style={{ color: textMuted }}>Ctrl+Enter to post</span>
                  <button
                    onClick={handlePost}
                    disabled={posting || !newText.trim()}
                    className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all hover:scale-105 disabled:opacity-50 disabled:scale-100 disabled:cursor-not-allowed"
                    style={{ background: accent, color: '#050810' }}
                  >
                    {posting ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
                    Post
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Comments list */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 size={24} className="animate-spin" style={{ color: textMuted }} />
        </div>
      ) : comments.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 gap-3">
          <MessageSquare size={40} style={{ color: isDark ? '#1e2640' : '#d6cdb8' }} />
          <p style={{ color: textMuted }}>No comments yet. Be the first!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {comments.map((comment) => (
            <CommentCard
              key={comment.id}
              comment={comment}
              user={user}
              isDark={isDark}
              accent={accent}
              textPrimary={textPrimary}
              textMuted={textMuted}
              cardBg={cardBg}
              border={border}
              inputBg={inputBg}
              onDelete={handleDelete}
              onLike={handleLike}
              onReply={(text) => handleReply(comment, text)}
              onEdit={handleEdit}
              onLoginRequired={onLoginRequired}
            />
          ))}
        </div>
      )}

      {/* Load more */}
      {hasMore && (
        <div className="mt-4 flex justify-center">
          <button
            onClick={() => load(page + 1, true)}
            disabled={loadingMore}
            className="flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold transition-all hover:scale-105"
            style={{ background: cardBg, color: textPrimary, border: `1px solid ${border}` }}
          >
            {loadingMore ? <Loader2 size={15} className="animate-spin" /> : <ChevronDown size={15} />}
            Load More Comments
          </button>
        </div>
      )}
    </div>
  )
}

// ─── Comment Card ─────────────────────────────────────────────────────────────

function CommentCard({
  comment, user, isDark, accent, textPrimary, textMuted, cardBg, border, inputBg,
  onDelete, onLike, onReply, onEdit, onLoginRequired
}: any) {
  const [showReply, setShowReply] = useState(false)
  const [replyText, setReplyText] = useState('')
  const [showReplies, setShowReplies] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editText, setEditText] = useState(comment.text)
  const [posting, setPosting] = useState(false)

  const isOwner = user?.id === comment.userId

  const handleReplyPost = async () => {
    if (!replyText.trim()) return
    setPosting(true)
    await onReply(replyText)
    setReplyText('')
    setPosting(false)
    setShowReply(false)
    setShowReplies(true)
  }

  const handleEditSave = async () => {
    if (!editText.trim() || editText === comment.text) { setIsEditing(false); return }
    await onEdit(comment.id, editText)
    setIsEditing(false)
  }

  return (
    <div className="rounded-2xl p-4" style={{ background: cardBg, border: `1px solid ${border}` }}>
      <div className="flex gap-3">
        <Avatar user={comment} size={36} />
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-bold" style={{ color: textPrimary }}>{comment.displayName}</span>
            <span className="text-[11px]" style={{ color: textMuted }}>@{comment.username}</span>
            <span className="text-[11px]" style={{ color: textMuted }}>·</span>
            <span className="text-[11px]" style={{ color: textMuted }}>{timeAgo(comment.createdAt)}</span>
            {comment.isEdited && <span className="text-[10px] italic" style={{ color: textMuted }}>(edited)</span>}
          </div>

          {/* Body */}
          {isEditing ? (
            <div className="mt-2">
              <textarea
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                rows={3}
                maxLength={1000}
                autoFocus
                className="w-full resize-none rounded-xl p-3 text-sm outline-none"
                style={{ background: inputBg, color: textPrimary, border: `1px solid ${border}` }}
              />
              <div className="mt-2 flex gap-2">
                <button onClick={handleEditSave} className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold" style={{ background: accent, color: '#050810' }}>
                  <Check size={12} />Save
                </button>
                <button onClick={() => { setIsEditing(false); setEditText(comment.text) }} className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs" style={{ color: textMuted }}>
                  <X size={12} />Cancel
                </button>
              </div>
            </div>
          ) : (
            <p className="mt-1 text-sm leading-relaxed break-words" style={{ color: textPrimary }}>{comment.text}</p>
          )}

          {/* Actions */}
          <div className="mt-2 flex items-center gap-3">
            <button
              onClick={() => onLike(comment.id)}
              className="flex items-center gap-1.5 text-[11px] font-medium transition-colors hover:opacity-80"
              style={{ color: comment.userLiked ? accent : textMuted }}
            >
              <ThumbsUp size={13} fill={comment.userLiked ? accent : 'none'} />
              {comment.likes > 0 && comment.likes}
            </button>

            <button
              onClick={() => { if (!user) { onLoginRequired(); return } setShowReply(!showReply) }}
              className="flex items-center gap-1.5 text-[11px] font-medium transition-colors hover:opacity-80"
              style={{ color: textMuted }}
            >
              <Reply size={13} />Reply
            </button>

            {isOwner && !isEditing && (
              <>
                <button onClick={() => setIsEditing(true)} className="flex items-center gap-1 text-[11px] transition-colors hover:opacity-80" style={{ color: textMuted }}>
                  <Edit3 size={12} />Edit
                </button>
                <button onClick={() => onDelete(comment.id)} className="flex items-center gap-1 text-[11px] transition-colors hover:opacity-80" style={{ color: '#ef4444' }}>
                  <Trash2 size={12} />Delete
                </button>
              </>
            )}
          </div>

          {/* Reply compose */}
          {showReply && user && (
            <div className="mt-3 flex gap-2">
              <Avatar user={user} size={28} />
              <div className="flex-1">
                <textarea
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={`Reply to @${comment.username}...`}
                  rows={2}
                  maxLength={500}
                  autoFocus
                  className="w-full resize-none rounded-xl p-2.5 text-xs outline-none"
                  style={{ background: inputBg, color: textPrimary, border: `1px solid ${border}` }}
                  onKeyDown={(e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleReplyPost() }}
                />
                <div className="mt-1.5 flex gap-2">
                  <button onClick={handleReplyPost} disabled={posting || !replyText.trim()} className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-[11px] font-bold disabled:opacity-50" style={{ background: accent, color: '#050810' }}>
                    {posting ? <Loader2 size={11} className="animate-spin" /> : <Send size={11} />} Reply
                  </button>
                  <button onClick={() => setShowReply(false)} className="rounded-lg px-3 py-1.5 text-[11px]" style={{ color: textMuted }}>Cancel</button>
                </div>
              </div>
            </div>
          )}

          {/* Replies toggle */}
          {comment.replies?.length > 0 && (
            <button
              onClick={() => setShowReplies(!showReplies)}
              className="mt-3 flex items-center gap-1.5 text-[11px] font-semibold"
              style={{ color: accent }}
            >
              <Reply size={12} />
              {showReplies ? 'Hide' : `Show ${comment.replies.length}`} repl{comment.replies.length !== 1 ? 'ies' : 'y'}
            </button>
          )}

          {/* Nested replies */}
          {showReplies && comment.replies?.length > 0 && (
            <div className="mt-3 space-y-3 pl-3" style={{ borderLeft: `2px solid ${border}` }}>
              {comment.replies.map((reply: Comment) => (
                <div key={reply.id} className="flex gap-2.5">
                  <Avatar user={reply} size={28} />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold" style={{ color: textPrimary }}>{reply.displayName}</span>
                      <span className="text-[10px]" style={{ color: textMuted }}>{timeAgo(reply.createdAt)}</span>
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed" style={{ color: textPrimary }}>{reply.text}</p>
                    <button
                      onClick={() => onLike(reply.id)}
                      className="mt-1 flex items-center gap-1 text-[10px] transition-colors hover:opacity-80"
                      style={{ color: reply.userLiked ? accent : textMuted }}
                    >
                      <ThumbsUp size={11} fill={reply.userLiked ? accent : 'none'} />
                      {reply.likes > 0 && reply.likes}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── Avatar ────────────────────────────────────────────────────────────────────

function Avatar({ user, size = 36 }: { user: any; size?: number }) {
  return (
    <div
      className="flex-shrink-0 overflow-hidden rounded-full flex items-center justify-center text-lg font-bold"
      style={{
        width: size,
        height: size,
        background: 'rgba(201,168,76,0.15)',
        border: '1px solid rgba(201,168,76,0.25)',
        fontSize: size * 0.45,
      }}
    >
      {user.avatarUrl
        ? <img src={user.avatarUrl} alt="" className="w-full h-full object-cover" />
        : user.avatarEmoji || '👤'
      }
    </div>
  )
}
