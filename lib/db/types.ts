/**
 * Database types for the application
 */

export interface User {
  id: number
  username: string
  password_hash: string
  created_at: string
}

export interface Category {
  id: number
  name: string
  slug: string
  description: string | null
  created_at: string
}

export interface Article {
  id: number
  title: string
  slug: string
  content: string
  excerpt: string | null
  featured_image: string | null
  category_id: number | null
  status: "draft" | "published"
  created_at: string
  updated_at: string
}

export interface ArticleWithCategory extends Article {
  category: Category | null
}

export interface Media {
  id: number
  filename: string
  original_name: string
  file_path: string
  file_type: "image" | "video"
  file_size: number
  uploaded_at: string
}

export interface DashboardStats {
  totalArticles: number
  publishedArticles: number
  draftArticles: number
  totalCategories: number
  totalMedia: number
  recentArticles: ArticleWithCategory[]
}
