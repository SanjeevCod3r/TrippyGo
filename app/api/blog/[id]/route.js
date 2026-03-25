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

export async function GET(request, { params }) {
  try {
    const { id } = params

    const { client, db } = await connectToMongo()
    const collection = db.collection('blog')

    const post = await collection.findOne({ _id: new ObjectId(id) })
    
    if (!post) {
      await client.close()
      return NextResponse.json(
        { error: 'Blog post not found' },
        { status: 404 }
      )
    }

    // Update view count
    await collection.updateOne(
      { _id: new ObjectId(id) },
      { $inc: { views: 1 } }
    )

    await client.close()

    return NextResponse.json({
      ...post,
      id: post._id.toString(),
      _id: post._id.toString()
    })
  } catch (error) {
    console.error('Blog GET by ID error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch blog post' },
      { status: 500 }
    )
  }
}

export async function PUT(request, { params }) {
  try {
    const { id } = params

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
      published
    } = body

    const { client, db } = await connectToMongo()
    const collection = db.collection('blog')

    // Check if post exists
    const existingPost = await collection.findOne({ _id: new ObjectId(id) })
    if (!existingPost) {
      await client.close()
      return NextResponse.json(
        { error: 'Blog post not found' },
        { status: 404 }
      )
    }

    // Update post
    const updateData = {
      updatedAt: new Date()
    }

    if (title !== undefined) updateData.title = title
    if (excerpt !== undefined) updateData.excerpt = excerpt
    if (content !== undefined) updateData.content = content
    if (image !== undefined) updateData.image = image
    if (category !== undefined) updateData.category = category
    if (tags !== undefined) updateData.tags = tags
    if (author !== undefined) updateData.author = author
    if (readTime !== undefined) updateData.readTime = readTime
    if (published !== undefined) updateData.published = published

    const result = await collection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    )

    await client.close()

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { error: 'Blog post not found' },
        { status: 404 }
      )
    }

    // Get updated post
    const { client: client2, db: db2 } = await connectToMongo()
    const updatedPost = await db2.collection('blog').findOne({ _id: new ObjectId(id) })
    await client2.close()
    
    return NextResponse.json({
      ...updatedPost,
      id: updatedPost._id.toString(),
      _id: updatedPost._id.toString()
    })
  } catch (error) {
    console.error('Blog PUT error:', error)
    return NextResponse.json(
      { error: 'Failed to update blog post' },
      { status: 500 }
    )
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = params

    // Verify admin token
    const decoded = verifyToken(request)
    if (!decoded || decoded.role !== 'admin') {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      )
    }

    const { client, db } = await connectToMongo()
    const collection = db.collection('blog')

    const result = await collection.deleteOne({ _id: new ObjectId(id) })
    
    await client.close()
    
    if (result.deletedCount === 0) {
      return NextResponse.json(
        { error: 'Blog post not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ message: 'Blog post deleted successfully' })
  } catch (error) {
    console.error('Blog DELETE error:', error)
    return NextResponse.json(
      { error: 'Failed to delete blog post' },
      { status: 500 }
    )
  }
}
