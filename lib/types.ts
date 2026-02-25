// ─── Existing types ──────────────────────────────────────────────────────────

export interface Episode {
  Title: string
  Description?: string
  Thumbnail: string
  URL: string
  Category: string
  Trending: string
  'EP No': number | string
  ID: string
  Trailer?: string
  Season: number | string
  'Backup Link'?: string
}

export interface SeriesInfo {
  Title: string
  Thumbnail: string
  Type: string
  ID: string
}

export interface SeriesGroup {
  name: string
  thumbnail: string
  type: string
  episodes: Episode[]
  seasons: number[]
}

export type QualityOption = '1080p' | '720p' | '480p' | '360p'
export const QUALITY_OPTIONS: QualityOption[] = ['1080p', '720p', '480p', '360p']

// ─── Auth ────────────────────────────────────────────────────────────────────

export interface AuthUser {
  id: string
  username: string
  email: string
  displayName: string
  avatarUrl?: string
  avatarEmoji: string
  bio?: string
  joinedAt: string
  isPremium: boolean
  telegramId?: string
  totalWatched?: number
  totalComments?: number
}

export interface AuthState {
  user: AuthUser | null
  token: string | null
  isLoading: boolean
  isLoggedIn: boolean
}

// ─── Social ──────────────────────────────────────────────────────────────────

export type RatingValue = 1 | 2 | 3 | 4 | 5

export interface SeriesRatingStats {
  seriesName: string
  averageRating: number
  totalRatings: number
  distribution: Record<number, number>
  userRating?: RatingValue
}

export type ReactionType = 'like' | 'dislike'

export interface EpisodeReactionStats {
  episodeId: string
  likes: number
  dislikes: number
  userReaction?: ReactionType
}

export interface Comment {
  id: string
  seriesName: string
  episodeId?: string
  userId: string
  username: string
  displayName: string
  avatarUrl?: string
  avatarEmoji: string
  text: string
  createdAt: string
  updatedAt?: string
  likes: number
  isEdited: boolean
  isDeleted: boolean
  replyTo?: string
  replies?: Comment[]
  userLiked?: boolean
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
}
