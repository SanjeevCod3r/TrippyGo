import { NextRequest, NextResponse } from 'next/server'
import { MongoClient, ObjectId } from 'mongodb'

const uri = process.env.MONGO_URL
const JWT_SECRET = process.env.JWT_SECRET || 'voyage-travel-secret-key-2024'

// Verify JWT Token
function verifyToken(request) {
  const authHeader = request.headers.get('authorization')
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null
  }
  const token = authHeader.split(' ')[1]
  try {
    const jwt = require('jsonwebtoken')
    return jwt.verify(token, JWT_SECRET)
  } catch (error) {
    return null
  }
}

async function connectToMongo() {
  const client = new MongoClient(uri)
  await client.connect()
  const db = client.db(process.env.DB_NAME)
  return { client, db }
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const published = searchParams.get('published')
    const category = searchParams.get('category')
    const limit = parseInt(searchParams.get('limit')) || 10
    const page = parseInt(searchParams.get('page')) || 1
    const skip = (page - 1) * limit

    const { client, db } = await connectToMongo()
    const collection = db.collection('blog')

    // Build query
    const query = {}
    if (published === 'true') {
      query.published = true
    }
    if (category && category !== 'all') {
      query.category = category
    }

    // Get posts
    const posts = await collection
      .find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .toArray()

    // Get total count
    const total = await collection.countDocuments(query)

    // Update view count for published posts
    if (published === 'true') {
      await collection.updateMany(
        { _id: { $in: posts.map(p => p._id) } },
        { $inc: { views: 1 } }
      )
    }

    await client.close()

    return NextResponse.json({
      posts: posts.map(post => ({
        ...post,
        id: post._id.toString(),
        _id: post._id.toString()
      })),
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Blog GET error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch blog posts' },
      { status: 500 }
    )
  }
}

export async function POST(request) {
  try {
    // Verify admin token
    const decoded = verifyToken(request)
    if (!decoded || decoded.role !== 'admin') {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const {
      title,
      excerpt,
      content,
      image,
      category,
      tags,
      author,
      readTime,
      published = false
    } = body

    // Validate required fields
    if (!title || !excerpt || !content || !category || !author) {
      return NextResponse.json(
        { error: 'Missing required fields: title, excerpt, content, category, author' },
        { status: 400 }
      )
    }

    const { client, db } = await connectToMongo()
    const collection = db.collection('blog')

    const blogPost = {
      title,
      excerpt,
      content,
      image: image || 'https://images.unsplash.com/photo-1488590528505-98d2b5aba04b',
      category,
      tags: tags || [],
      author,
      readTime: readTime || Math.ceil(content.length / 1000), // Estimate read time
      published,
      createdAt: new Date(),
      updatedAt: new Date(),
      views: 0,
      likes: 0,
      comments: 0
    }

    const result = await collection.insertOne(blogPost)
    await client.close()
    
    return NextResponse.json({
      ...blogPost,
      id: result.insertedId.toString(),
      _id: result.insertedId.toString()
    }, { status: 201 })
  } catch (error) {
    console.error('Blog POST error:', error)
    return NextResponse.json(
      { error: 'Failed to create blog post' },
      { status: 500 }
    )
  }
}
