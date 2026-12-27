export type Role = 'member' | 'admin' | 'master'
export type Source = 'official' | 'community'

export interface Page<T> {
  items: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export interface Me {
  id: string
  nickname: string
  email: string
  role: Role
  joinedAt: string
  marketingAgreed: boolean
}
export interface AuthResponse {
  accessToken: string
  user: Me
}

export interface Taxonomy {
  slug: string
  name: string
}
export interface Ingredient {
  slug: string
  name: string
  nameEn?: string
  category: Taxonomy
  abv?: number | null
  imageUrl: string | null
  description: string | null
  usedIn?: number
}
export interface CocktailSummary {
  slug: string
  name: string
  nameEn?: string
  source: Source
  category: Taxonomy | null
  abv: number | null
  abvEstimated: boolean
  isAlcoholic: boolean
  imageUrl: string | null
  isFavorite: boolean
}
export interface CocktailDetail extends CocktailSummary {
  description: string | null
  glass: string | null
  ingredients: { ingredient: Ingredient; measure: string }[]
  instructions: string[]
  recipePostId: string | null
  favoriteCount: number
}
export interface Home {
  today: CocktailSummary & { description: string | null; glass: string | null }
  popular: CocktailSummary[]
  communityRecipes: CocktailSummary[]
  latestPosts: PostSummary[]
  counts: { official: number; ingredients: number; meals: number }
}

export interface Mood {
  slug: string
  name: string
  keywords: string[]
  description: string
  taste: string
}
export interface MoodResult {
  mood: Mood
  suggestedIngredients: string[]
  cocktails: CocktailSummary[]
}
export interface IngredientMatch extends CocktailSummary {
  matched: number
  total: number
  missing: string[]
}

export interface MealSummary {
  slug: string
  name: string
  nameEn: string
  category: string
  area: string
  imageUrl: string | null
  description: string
}
export interface Pairings {
  flavors: { flavor: string; label: string }[]
  meals: (MealSummary & { reason: string; flavor: string })[]
}
export interface MealDetail extends MealSummary {
  youtubeUrl: string | null
  instructions: string[]
  ingredients: { name: string; nameEn: string; measure: string }[]
  source: string
}

export interface Board {
  key: string
  kind: 'recipe' | 'general'
  name: string
  description: string
  enabled: boolean
}
export interface Author {
  id: string
  nickname: string
}
export interface PostSummary {
  id: string
  board: string
  title: string
  excerpt: string
  author: Author
  imageUrl: string | null
  createdAt: string
  likeCount: number
  commentCount: number
  catalogSlug: string | null
  hidden: boolean
}
export interface RecipeLine {
  ingredientSlug: string
  ingredientName?: string
  imageUrl?: string | null
  amount: number
  unit: string
}
export interface PostDetail extends PostSummary {
  body: string
  boardKind: 'recipe' | 'general'
  likedByMe: boolean
  isRecipeFavorite: boolean
  canEdit: boolean
  imageMediaId: string | null
  reportedByMe: boolean
  recipe: {
    name: string
    categorySlug: string
    abv: number | null
    abvEstimated: boolean
    instructions: string[]
    ingredients: RecipeLine[]
  } | null
}
export interface Comment {
  id: string
  author: Author
  body: string
  createdAt: string
  canEdit: boolean
}
export interface Notification {
  id: string
  type: 'comment' | 'ticket_reply'
  title: string
  description: string
  targetPath: string | null
  createdAt: string
  read: boolean
}

export type TicketState = 'open' | 'in_progress' | 'resolved'
export interface TicketSummary {
  id: string
  title: string
  state: TicketState
  aiReplyState: 'pending' | 'complete' | 'failed'
  createdAt: string
  author?: Author
  body?: string
}
export interface Ticket extends TicketSummary {
  body: string
  author: Author
  comments: { id: string; source: 'ai' | 'staff'; body: string; createdAt: string }[]
  groups: { id: string; title: string }[]
}
export interface ChatSummary {
  id: string
  title: string
  ticketId: string | null
  lastMessage: string | null
  updatedAt: string
}
export interface Chat {
  id: string
  title: string
  ticketId: string | null
  messages: { id: string; role: 'user' | 'assistant'; content: string; createdAt: string }[]
}

export interface SupportStats {
  totalTickets: number
  unclassifiedCount: number
  groups: { id: string; title: string; summary: string; ticketCount: number }[]
}
export interface SentimentCount {
  positive: number
  neutral: number
  negative: number
}
export interface BoardOpinions {
  totalPosts: number
  unclassifiedCount: number
  sentiment: SentimentCount
  topics: ({ id: string; title: string; summary: string; postCount: number } & SentimentCount)[]
}
export interface TopicPost {
  id: string
  board: string
  title: string
  authorNickname: string
  sentiment: 'positive' | 'neutral' | 'negative' | null
  createdAt: string
}
export interface Report {
  id: string
  postId: string
  postTitle: string
  reason: string
  state: 'open' | 'dismissed' | 'actioned'
  reporter: string
  createdAt: string
  handledAt: string | null
  postStatus: 'visible' | 'hidden' | 'deleted'
  snapshot: { title: string; body: string; capturedAt: string } | null
}
export interface ManagedUser extends Me {
  status: 'active' | 'suspended' | 'banned'
  suspendedUntil: string | null
}
export interface ModerationAction {
  id: string
  action: string
  reason: string
  actor: string
  suspendedUntil: string | null
  createdAt: string
}
