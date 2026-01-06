/**
 * Database Initialization Script
 * Run this to create the database and seed initial data
 *
 * Usage: node lib/db/init.js
 */

const bcrypt = require("bcryptjs")

// Import database functions
let getDb, initializeDatabase, createUser, createCategory, createArticle

// Since we're using ES modules, we need to handle the import differently
async function init() {
  // Dynamic import for ES modules
  const { default: Database } = await import("better-sqlite3")
  const path = await import("path")
  const fs = await import("fs")

  const DB_DIR = path.join(process.cwd(), "database")
  const DB_PATH = path.join(DB_DIR, "ridgeview.db")

  // Ensure database directory exists
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true })
  }

  const db = new Database(DB_PATH)
  db.pragma("foreign_keys = ON")
  db.pragma("journal_mode = WAL")

  console.log("Creating database tables...")

  // Create users table
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `)

  // Create categories table
  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `)

  // Create articles table
  db.exec(`
    CREATE TABLE IF NOT EXISTS articles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      content TEXT,
      excerpt TEXT,
      featured_image TEXT,
      category_id INTEGER,
      status TEXT DEFAULT 'draft' CHECK(status IN ('draft', 'published')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
    )
  `)

  // Create media table
  db.exec(`
    CREATE TABLE IF NOT EXISTS media (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      filename TEXT NOT NULL,
      original_name TEXT NOT NULL,
      file_path TEXT NOT NULL,
      file_type TEXT CHECK(file_type IN ('image', 'video')) NOT NULL,
      file_size INTEGER NOT NULL,
      uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `)

  // Create indexes
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_articles_status ON articles(status);
    CREATE INDEX IF NOT EXISTS idx_articles_category ON articles(category_id);
    CREATE INDEX IF NOT EXISTS idx_articles_created ON articles(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_media_type ON media(file_type);
  `)

  console.log("Database tables created successfully!")

  // Check if admin user exists
  const adminUser = db.prepare("SELECT * FROM users WHERE username = 'admin'").get()

  if (!adminUser) {
    console.log("Creating default admin user...")
    const passwordHash = bcrypt.hashSync("admin123", 10)
    db.prepare("INSERT INTO users (username, password_hash) VALUES (?, ?)").run("admin", passwordHash)
    console.log("Admin user created!")
    console.log("  Username: admin")
    console.log("  Password: admin123")
    console.log("  Please change this password after first login!")
  } else {
    console.log("Admin user already exists, skipping...")
  }

  // Check if categories exist
  const categoryCount = db.prepare("SELECT COUNT(*) as count FROM categories").get().count

  if (categoryCount === 0) {
    console.log("Creating sample categories...")
    const categories = [
      { name: "技术分享", description: "技术相关的文章和教程" },
      { name: "生活随笔", description: "日常生活和思考" },
      { name: "项目经验", description: "项目开发经验分享" },
    ]

    const generateSlug = (text) =>
      text
        .toLowerCase()
        .trim()
        .replace(/\s+/g, "-")
        .replace(/[^\w\-]+/g, "")
        .replace(/\-\-+/g, "-")

    categories.forEach((cat) => {
      const slug = generateSlug(cat.name)
      db.prepare("INSERT INTO categories (name, slug, description) VALUES (?, ?, ?)").run(
        cat.name,
        slug,
        cat.description
      )
    })

    console.log("Sample categories created!")
  } else {
    console.log("Categories already exist, skipping...")
  }

  // Check if articles exist
  const articleCount = db.prepare("SELECT COUNT(*) as count FROM articles").get().count

  if (articleCount === 0) {
    console.log("Creating sample articles...")

    const techCategoryId = db.prepare("SELECT id FROM categories WHERE slug = 'ji-shu-fen-xiang'").get().id
    const lifeCategoryId = db.prepare("SELECT id FROM categories WHERE slug = 'sheng-huo-sui-bi'").get().id

    const generateSlug = (text) =>
      text
        .toLowerCase()
        .trim()
        .replace(/\s+/g, "-")
        .replace(/[^\w\-]+/g, "")
        .replace(/\-\-+/g, "-")

    const sampleArticles = [
      {
        title: "欢迎来到 RidgeView CMS",
        slug: "huan-ying-lai-dao-ridgeview-cms",
        content: `
          <h1>欢迎使用 RidgeView CMS</h1>
          <p>这是一个现代化的内容管理系统，具有以下特点：</p>
          <ul>
            <li>简洁的后台管理界面</li>
            <li>强大的富文本编辑器</li>
            <li>媒体文件管理</li>
            <li>响应式设计</li>
          </ul>
          <h2>开始使用</h2>
          <p>登录后台管理界面开始创建您的第一篇文章。</p>
          <blockquote>提示：默认管理员账号是 admin，密码是 admin123</blockquote>
          <p>祝您使用愉快！</p>
        `,
        excerpt: "欢迎使用 RidgeView CMS，这是一个现代化的内容管理系统。",
        category_id: techCategoryId,
        status: "published",
      },
      {
        title: "第一篇示例文章",
        slug: "di-yi-pian-shi-li-wen-zhang",
        content: `
          <h2>这是第一篇示例文章</h2>
          <p>您可以编辑或删除这篇文章，开始创建您自己的内容。</p>
          <h3>富文本编辑器功能</h3>
          <p>我们的编辑器支持：</p>
          <ul>
            <li><strong>粗体</strong>、<em>斜体</em>、<u>下划线</u></li>
            <li>有序列表和无序列表</li>
            <li>引用块</li>
            <li>代码块</li>
            <li>图片和视频</li>
            <li>表格</li>
          </ul>
          <pre><code>// 代码示例
function hello() {
  console.log("Hello, RidgeView!");
}</code></pre>
          <p>开始探索所有功能吧！</p>
        `,
        excerpt: "这是第一篇示例文章，您可以编辑或删除它。",
        category_id: lifeCategoryId,
        status: "published",
      },
      {
        title: "关于我们",
        slug: "guan-yu-wo-men",
        content: `
          <h2>关于 RidgeView CMS</h2>
          <p>RidgeView CMS 是一个基于 Next.js 构建的现代化内容管理系统。</p>
          <h3>技术栈</h3>
          <ul>
            <li>Next.js 14+ (App Router)</li>
            <li>TypeScript</li>
            <li>Tailwind CSS</li>
            <li>SQLite 数据库</li>
            <li>Tiptap 富文本编辑器</li>
          </ul>
          <p>希望您喜欢使用我们的系统！</p>
        `,
        excerpt: "了解 RidgeView CMS 的技术栈和特点。",
        category_id: techCategoryId,
        status: "published",
      },
    ]

    sampleArticles.forEach((article) => {
      db.prepare(
        `
        INSERT INTO articles (title, slug, content, excerpt, category_id, status)
        VALUES (?, ?, ?, ?, ?, ?)
      `
      ).run(
        article.title,
        article.slug,
        article.content,
        article.excerpt,
        article.category_id,
        article.status
      )
    })

    console.log("Sample articles created!")
  } else {
    console.log("Articles already exist, skipping...")
  }

  db.close()

  console.log("\n" + "=".repeat(50))
  console.log("Database initialization completed successfully!")
  console.log("=".repeat(50))
}

init().catch(console.error)
