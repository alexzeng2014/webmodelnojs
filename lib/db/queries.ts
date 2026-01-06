/**
 * Database Query Functions
 * All database operations go through these functions
 */

import { getDb } from "./index"
import type { User, Category, Article, ArticleWithCategory, Media, DashboardStats } from "./types"
import { generateSlug } from "../utils"

// ============ USER QUERIES ============

/**
 * Find user by username
 */
export function findUserByUsername(username: string): User | undefined {
  const db = getDb()
  return db
    .prepare("SELECT * FROM users WHERE username = ?")
    .get(username) as User | undefined
}

/**
 * Find user by ID
 */
export function findUserById(id: number): User | undefined {
  const db = getDb()
  return db
    .prepare("SELECT * FROM users WHERE id = ?")
    .get(id) as User | undefined
}

/**
 * Create new user
 */
export function createUser(username: string, passwordHash: string): User {
  const db = getDb()
  const result = db
    .prepare("INSERT INTO users (username, password_hash) VALUES (?, ?)")
    .run(username, passwordHash)

  return findUserById(result.lastInsertRowid as number)!
}

// ============ CATEGORY QUERIES ============

/**
 * Get all categories
 */
export function getAllCategories(): Category[] {
  const db = getDb()
  return db
    .prepare("SELECT * FROM categories ORDER BY name ASC")
    .all() as Category[]
}

/**
 * Get category by ID
 */
export function getCategoryById(id: number): Category | undefined {
  const db = getDb()
  return db
    .prepare("SELECT * FROM categories WHERE id = ?")
    .get(id) as Category | undefined
}

/**
 * Get category by slug
 */
export function getCategoryBySlug(slug: string): Category | undefined {
  const db = getDb()
  return db
    .prepare("SELECT * FROM categories WHERE slug = ?")
    .get(slug) as Category | undefined
}

/**
 * Create new category
 */
export function createCategory(name: string, description?: string): Category {
  const db = getDb()
  const slug = generateSlug(name)
  const result = db
    .prepare("INSERT INTO categories (name, slug, description) VALUES (?, ?, ?)")
    .run(name, slug, description || null)

  return getCategoryById(result.lastInsertRowid as number)!
}

/**
 * Update category
 */
export function updateCategory(id: number, name: string, description?: string): Category | undefined {
  const db = getDb()
  const slug = generateSlug(name)
  db
    .prepare("UPDATE categories SET name = ?, slug = ?, description = ? WHERE id = ?")
    .run(name, slug, description || null, id)

  return getCategoryById(id)
}

/**
 * Delete category
 */
export function deleteCategory(id: number): boolean {
  const db = getDb()
  const result = db.prepare("DELETE FROM categories WHERE id = ?").run(id)
  return result.changes > 0
}

/**
 * Get article count for category
 */
export function getCategoryArticleCount(categoryId: number): number {
  const db = getDb()
  const result = db
    .prepare("SELECT COUNT(*) as count FROM articles WHERE category_id = ?")
    .get(categoryId) as { count: number }
  return result.count
}

// ============ ARTICLE QUERIES ============

/**
 * Get all articles with optional filters
 */
export function getArticles(options: {
  status?: "draft" | "published"
  categoryId?: number
  limit?: number
  offset?: number
  search?: string
} = {}): ArticleWithCategory[] {
  const db = getDb()
  let query = `
    SELECT a.*, c.id as category_id, c.name as category_name, c.slug as category_slug,
           c.description as category_description, c.created_at as category_created_at
    FROM articles a
    LEFT JOIN categories c ON a.category_id = c.id
    WHERE 1=1
  `
  const params: any[] = []

  if (options.status) {
    query += " AND a.status = ?"
    params.push(options.status)
  }

  if (options.categoryId) {
    query += " AND a.category_id = ?"
    params.push(options.categoryId)
  }

  if (options.search) {
    query += " AND (a.title LIKE ? OR a.content LIKE ?)"
    params.push(`%${options.search}%`, `%${options.search}%`)
  }

  query += " ORDER BY a.created_at DESC"

  if (options.limit) {
    query += " LIMIT ?"
    params.push(options.limit)

    if (options.offset) {
      query += " OFFSET ?"
      params.push(options.offset)
    }
  }

  const rows = db.prepare(query).all(...params) as any[]
  return rows.map((row) => mapArticleWithCategory(row))
}

/**
 * Get article by ID
 */
export function getArticleById(id: number): ArticleWithCategory | undefined {
  const db = getDb()
  const row = db
    .prepare(`
      SELECT a.*, c.id as category_id, c.name as category_name, c.slug as category_slug,
             c.description as category_description, c.created_at as category_created_at
      FROM articles a
      LEFT JOIN categories c ON a.category_id = c.id
      WHERE a.id = ?
    `)
    .get(id) as any

  return row ? mapArticleWithCategory(row) : undefined
}

/**
 * Get article by slug
 */
export function getArticleBySlug(slug: string): ArticleWithCategory | undefined {
  const db = getDb()
  const row = db
    .prepare(`
      SELECT a.*, c.id as category_id, c.name as category_name, c.slug as category_slug,
             c.description as category_description, c.created_at as category_created_at
      FROM articles a
      LEFT JOIN categories c ON a.category_id = c.id
      WHERE a.slug = ?
    `)
    .get(slug) as any

  return row ? mapArticleWithCategory(row) : undefined
}

/**
 * Create new article
 */
export function createArticle(data: {
  title: string
  slug?: string
  content?: string
  excerpt?: string
  featured_image?: string
  category_id?: number
  status?: "draft" | "published"
}): Article {
  const db = getDb()
  const slug = data.slug || generateSlug(data.title)

  const result = db
    .prepare(`
      INSERT INTO articles (title, slug, content, excerpt, featured_image, category_id, status)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      data.title,
      slug,
      data.content || null,
      data.excerpt || null,
      data.featured_image || null,
      data.category_id || null,
      data.status || "draft"
    )

  return getArticleById(result.lastInsertRowid as number)!
}

/**
 * Update article
 */
export function updateArticle(
  id: number,
  data: {
    title?: string
    slug?: string
    content?: string
    excerpt?: string
    featured_image?: string
    category_id?: number
    status?: "draft" | "published"
  }
): ArticleWithCategory | undefined {
  const db = getDb()

  const updates: string[] = []
  const params: any[] = []

  if (data.title !== undefined) {
    updates.push("title = ?")
    params.push(data.title)
  }

  if (data.slug !== undefined) {
    updates.push("slug = ?")
    params.push(data.slug)
  }

  if (data.content !== undefined) {
    updates.push("content = ?")
    params.push(data.content)
  }

  if (data.excerpt !== undefined) {
    updates.push("excerpt = ?")
    params.push(data.excerpt)
  }

  if (data.featured_image !== undefined) {
    updates.push("featured_image = ?")
    params.push(data.featured_image)
  }

  if (data.category_id !== undefined) {
    updates.push("category_id = ?")
    params.push(data.category_id)
  }

  if (data.status !== undefined) {
    updates.push("status = ?")
    params.push(data.status)
  }

  updates.push("updated_at = CURRENT_TIMESTAMP")
  params.push(id)

  db.prepare(`UPDATE articles SET ${updates.join(", ")} WHERE id = ?`).run(...params)

  return getArticleById(id)
}

/**
 * Delete article
 */
export function deleteArticle(id: number): boolean {
  const db = getDb()
  const result = db.prepare("DELETE FROM articles WHERE id = ?").run(id)
  return result.changes > 0
}

/**
 * Get total article count
 */
export function getArticleCount(options: { status?: "draft" | "published" } = {}): number {
  const db = getDb()
  let query = "SELECT COUNT(*) as count FROM articles"
  const params: any[] = []

  if (options.status) {
    query += " WHERE status = ?"
    params.push(options.status)
  }

  const result = db.prepare(query).get(...params) as { count: number }
  return result.count
}

/**
 * Get recent articles
 */
export function getRecentArticles(limit: number = 5): ArticleWithCategory[] {
  return getArticles({ status: "published", limit })
}

// ============ MEDIA QUERIES ============

/**
 * Get all media files
 */
export function getAllMedia(options: { type?: "image" | "video"; limit?: number; offset?: number } = {}): Media[] {
  const db = getDb()
  let query = "SELECT * FROM media WHERE 1=1"
  const params: any[] = []

  if (options.type) {
    query += " AND file_type = ?"
    params.push(options.type)
  }

  query += " ORDER BY uploaded_at DESC"

  if (options.limit) {
    query += " LIMIT ?"
    params.push(options.limit)

    if (options.offset) {
      query += " OFFSET ?"
      params.push(options.offset)
    }
  }

  return db.prepare(query).all(...params) as Media[]
}

/**
 * Get media by ID
 */
export function getMediaById(id: number): Media | undefined {
  const db = getDb()
  return db.prepare("SELECT * FROM media WHERE id = ?").get(id) as Media | undefined
}

/**
 * Create media record
 */
export function createMedia(data: {
  filename: string
  original_name: string
  file_path: string
  file_type: "image" | "video"
  file_size: number
}): Media {
  const db = getDb()
  const result = db
    .prepare(
      "INSERT INTO media (filename, original_name, file_path, file_type, file_size) VALUES (?, ?, ?, ?, ?)"
    )
    .run(data.filename, data.original_name, data.file_path, data.file_type, data.file_size)

  return getMediaById(result.lastInsertRowid as number)!
}

/**
 * Delete media
 */
export function deleteMedia(id: number): boolean {
  const db = getDb()
  const result = db.prepare("DELETE FROM media WHERE id = ?").run(id)
  return result.changes > 0
}

/**
 * Get media count
 */
export function getMediaCount(): number {
  const db = getDb()
  const result = db.prepare("SELECT COUNT(*) as count FROM media").get() as { count: number }
  return result.count
}

// ============ DASHBOARD STATS ============

/**
 * Get dashboard statistics
 */
export function getDashboardStats(): DashboardStats {
  const db = getDb()

  const totalArticles = (db.prepare("SELECT COUNT(*) as count FROM articles").get() as { count: number }).count
  const publishedArticles = (db.prepare("SELECT COUNT(*) as count FROM articles WHERE status = 'published'").get() as { count: number }).count
  const draftArticles = (db.prepare("SELECT COUNT(*) as count FROM articles WHERE status = 'draft'").get() as { count: number }).count
  const totalCategories = (db.prepare("SELECT COUNT(*) as count FROM categories").get() as { count: number }).count
  const totalMedia = (db.prepare("SELECT COUNT(*) as count FROM media").get() as { count: number }).count

  const recentArticles = getArticles({ limit: 5 })

  return {
    totalArticles,
    publishedArticles,
    draftArticles,
    totalCategories,
    totalMedia,
    recentArticles,
  }
}

// ============ HELPER FUNCTIONS ============

/**
 * Map database row to ArticleWithCategory
 */
function mapArticleWithCategory(row: any): ArticleWithCategory {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    content: row.content,
    excerpt: row.excerpt,
    featured_image: row.featured_image,
    category_id: row.category_id,
    status: row.status,
    created_at: row.created_at,
    updated_at: row.updated_at,
    category:
      row.category_id || row.category_name
        ? {
            id: row.category_id,
            name: row.category_name,
            slug: row.category_slug,
            description: row.category_description,
            created_at: row.category_created_at,
          }
        : null,
  }
}
