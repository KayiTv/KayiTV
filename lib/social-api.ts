/**
 * MOCK SOCIAL API
 * All functions here mirror exactly what your real MongoDB API will look like.
 * To go live: replace each function body with a fetch() to your API route.
 *
 * Example real implementation:
 *   export async function getRatingStats(seriesName: string) {
 *     const res = await fetch(`/api/ratings?series=${encodeURIComponent(seriesName)}`, {
 *       headers: { Authorization: `Bearer ${getToken()}` }
 *     })
 *     return res.json()
 *   }
 */

import type {
  SeriesRatingStats, EpisodeReactionStats,
  Comment, RatingValue, ReactionType, ApiResponse
} from './types'

// ─── In-memory mock store (localStorage-backed) ───────────────────────────────

const MOCK_KEY = 'kayi_tv_social_mock'

interface MockStore {
  ratings: Record<string, { sum: number; count: number; dist: Record<number, number>; userRating?: number }>
  reactions: Record<string, { likes: number; dislikes: number; userReaction?: string }>
  comments: Comment[]
  commentLikes: Record<string, boolean>  // `${commentId}_${userId}`
}

function loadMock(): MockStore {
  if (typeof window === 'undefined') return { ratings: {}, reactions: {}, comments: [], commentLikes: {} }
  try {
    const raw = localStorage.getItem(MOCK_KEY)
    return raw ? JSON.parse(raw) : { ratings: {}, reactions: {}, comments: [], commentLikes: {} }
  } catch { return { ratings: {}, reactions: {}, comments: [], commentLikes: {} } }
}

function saveMock(store: MockStore) {
  if (typeof window === 'undefined') return
  try { localStorage.setItem(MOCK_KEY, JSON.stringify(store)) } catch {}
}

// ─── Ratings ──────────────────────────────────────────────────────────────────

export async function getRatingStats(
  seriesName: string,
  userId?: string
): Promise<SeriesRatingStats> {
  // TODO: replace with → fetch(`/api/ratings/${encodeURIComponent(seriesName)}`)
  await delay(100)
  const store = loadMock()
  const entry = store.ratings[seriesName] || { sum: 0, count: 0, dist: {} }
  const avg = entry.count > 0 ? entry.sum / entry.count : 0

  return {
    seriesName,
    averageRating: Math.round(avg * 10) / 10,
    totalRatings: entry.count,
    distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, ...entry.dist },
    userRating: entry.userRating as RatingValue | undefined,
  }
}

export async function submitRating(
  seriesName: string,
  rating: RatingValue,
  userId: string
): Promise<ApiResponse<SeriesRatingStats>> {
  // TODO: replace with → fetch('/api/ratings', { method: 'POST', body: JSON.stringify({seriesName, rating}) })
  await delay(200)
  const store = loadMock()
  const entry = store.ratings[seriesName] || { sum: 0, count: 0, dist: {}, userRating: undefined }

  // If user already rated, update
  if (entry.userRating) {
    entry.sum = entry.sum - entry.userRating + rating
    entry.dist[entry.userRating] = Math.max(0, (entry.dist[entry.userRating] || 1) - 1)
  } else {
    entry.sum += rating
    entry.count += 1
  }
  entry.dist[rating] = (entry.dist[rating] || 0) + 1
  entry.userRating = rating
  store.ratings[seriesName] = entry
  saveMock(store)

  return { success: true, data: await getRatingStats(seriesName, userId) }
}

// ─── Episode Reactions (like/dislike) ─────────────────────────────────────────

export async function getReactionStats(
  episodeId: string,
  userId?: string
): Promise<EpisodeReactionStats> {
  // TODO: replace with → fetch(`/api/reactions/${episodeId}`)
  await delay(80)
  const store = loadMock()
  const entry = store.reactions[episodeId] || { likes: 0, dislikes: 0 }
  return {
    episodeId,
    likes: entry.likes,
    dislikes: entry.dislikes,
    userReaction: entry.userReaction as ReactionType | undefined,
  }
}

export async function submitReaction(
  episodeId: string,
  reaction: ReactionType,
  userId: string
): Promise<ApiResponse<EpisodeReactionStats>> {
  // TODO: replace with → fetch('/api/reactions', { method: 'POST', body: JSON.stringify({episodeId, reaction}) })
  await delay(150)
  const store = loadMock()
  const entry = store.reactions[episodeId] || { likes: 0, dislikes: 0, userReaction: undefined }

  // Toggle off if same
  if (entry.userReaction === reaction) {
    if (reaction === 'like') entry.likes = Math.max(0, entry.likes - 1)
    else entry.dislikes = Math.max(0, entry.dislikes - 1)
    entry.userReaction = undefined
  } else {
    // Remove old reaction
    if (entry.userReaction === 'like') entry.likes = Math.max(0, entry.likes - 1)
    if (entry.userReaction === 'dislike') entry.dislikes = Math.max(0, entry.dislikes - 1)
    // Add new
    if (reaction === 'like') entry.likes += 1
    else entry.dislikes += 1
    entry.userReaction = reaction
  }

  store.reactions[episodeId] = entry
  saveMock(store)
  return { success: true, data: await getReactionStats(episodeId, userId) }
}

// ─── Comments ─────────────────────────────────────────────────────────────────

export async function getComments(
  seriesName: string,
  episodeId?: string,
  userId?: string,
  page = 1,
  pageSize = 20
): Promise<{ comments: Comment[]; total: number; hasMore: boolean }> {
  // TODO: replace with → fetch(`/api/comments?series=${seriesName}&episode=${episodeId}&page=${page}`)
  await delay(200)
  const store = loadMock()
  const all = store.comments.filter(
    (c) => c.seriesName === seriesName &&
    (episodeId ? c.episodeId === episodeId : !c.episodeId) &&
    !c.replyTo &&
    !c.isDeleted
  )

  // Sort newest first
  all.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  // Attach replies
  const withReplies = all.map((c) => ({
    ...c,
    userLiked: userId ? !!store.commentLikes[`${c.id}_${userId}`] : false,
    replies: store.comments
      .filter((r) => r.replyTo === c.id && !r.isDeleted)
      .map((r) => ({
        ...r,
        userLiked: userId ? !!store.commentLikes[`${r.id}_${userId}`] : false,
      }))
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()),
  }))

  const start = (page - 1) * pageSize
  return {
    comments: withReplies.slice(start, start + pageSize),
    total: all.length,
    hasMore: start + pageSize < all.length,
  }
}

export async function postComment(
  seriesName: string,
  text: string,
  user: { id: string; username: string; displayName: string; avatarEmoji: string; avatarUrl?: string },
  episodeId?: string,
  replyTo?: string
): Promise<ApiResponse<Comment>> {
  // TODO: replace with → fetch('/api/comments', { method: 'POST', body: JSON.stringify({...}) })
  await delay(300)
  if (!text.trim()) return { success: false, error: 'Comment cannot be empty' }
  if (text.length > 1000) return { success: false, error: 'Comment too long (max 1000 chars)' }

  const store = loadMock()
  const comment: Comment = {
    id: `c_${Date.now()}_${Math.random().toString(36).slice(2)}`,
    seriesName,
    episodeId,
    userId: user.id,
    username: user.username,
    displayName: user.displayName,
    avatarUrl: user.avatarUrl,
    avatarEmoji: user.avatarEmoji,
    text: text.trim(),
    createdAt: new Date().toISOString(),
    likes: 0,
    isEdited: false,
    isDeleted: false,
    replyTo,
  }
  store.comments.unshift(comment)
  saveMock(store)
  return { success: true, data: comment }
}

export async function deleteComment(
  commentId: string,
  userId: string
): Promise<ApiResponse<void>> {
  // TODO: replace with → fetch(`/api/comments/${commentId}`, { method: 'DELETE' })
  await delay(200)
  const store = loadMock()
  const idx = store.comments.findIndex((c) => c.id === commentId && c.userId === userId)
  if (idx === -1) return { success: false, error: 'Comment not found or unauthorized' }
  store.comments[idx].isDeleted = true
  saveMock(store)
  return { success: true }
}

export async function likeComment(
  commentId: string,
  userId: string
): Promise<ApiResponse<{ likes: number; userLiked: boolean }>> {
  // TODO: replace with → fetch(`/api/comments/${commentId}/like`, { method: 'POST' })
  await delay(100)
  const store = loadMock()
  const key = `${commentId}_${userId}`
  const comment = store.comments.find((c) => c.id === commentId)
  if (!comment) return { success: false, error: 'Comment not found' }

  if (store.commentLikes[key]) {
    delete store.commentLikes[key]
    comment.likes = Math.max(0, comment.likes - 1)
  } else {
    store.commentLikes[key] = true
    comment.likes += 1
  }
  saveMock(store)
  return { success: true, data: { likes: comment.likes, userLiked: !!store.commentLikes[key] } }
}

export async function editComment(
  commentId: string,
  userId: string,
  newText: string
): Promise<ApiResponse<Comment>> {
  // TODO: replace with → fetch(`/api/comments/${commentId}`, { method: 'PATCH', body: JSON.stringify({text: newText}) })
  await delay(200)
  const store = loadMock()
  const comment = store.comments.find((c) => c.id === commentId && c.userId === userId)
  if (!comment) return { success: false, error: 'Unauthorized' }
  comment.text = newText.trim()
  comment.isEdited = true
  comment.updatedAt = new Date().toISOString()
  saveMock(store)
  return { success: true, data: comment }
}

// ─── Utility ─────────────────────────────────────────────────────────────────

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export function formatCount(n: number): string {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`
  return String(n)
}

export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const m = Math.floor(diff / 60000)
  const h = Math.floor(m / 60)
  const d = Math.floor(h / 24)
  const w = Math.floor(d / 7)
  if (w > 0) return `${w}w ago`
  if (d > 0) return `${d}d ago`
  if (h > 0) return `${h}h ago`
  if (m > 0) return `${m}m ago`
  return 'just now'
}
