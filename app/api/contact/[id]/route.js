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

    // Verify admin token
    const decoded = verifyToken(request)
    if (!decoded || decoded.role !== 'admin') {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      )
    }

    const { client, db } = await connectToMongo()
    const collection = db.collection('contacts')

    const lead = await collection.findOne({ _id: new ObjectId(id) })
    
    if (!lead) {
      await client.close()
      return NextResponse.json(
        { error: 'Contact lead not found' },
        { status: 404 }
      )
    }

    await client.close()

    return NextResponse.json({
      ...lead,
      id: lead._id.toString(),
      _id: lead._id.toString()
    })
  } catch (error) {
    console.error('Contact GET by ID error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch contact lead' },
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
      status,
      priority,
      assignedTo,
      notes
    } = body

    const { client, db } = await connectToMongo()
    const collection = db.collection('contacts')

    // Check if lead exists
    const existingLead = await collection.findOne({ _id: new ObjectId(id) })
    if (!existingLead) {
      await client.close()
      return NextResponse.json(
        { error: 'Contact lead not found' },
        { status: 404 }
      )
    }

    // Update lead
    const updateData = {
      updatedAt: new Date()
    }

    if (status !== undefined) updateData.status = status
    if (priority !== undefined) updateData.priority = priority
    if (assignedTo !== undefined) updateData.assignedTo = assignedTo
    if (notes !== undefined) updateData.notes = notes

    const result = await collection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    )

    await client.close()

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { error: 'Contact lead not found' },
        { status: 404 }
      )
    }

    // Get updated lead
    const { client: client2, db: db2 } = await connectToMongo()
    const updatedLead = await db2.collection('contacts').findOne({ _id: new ObjectId(id) })
    await client2.close()
    
    return NextResponse.json({
      ...updatedLead,
      id: updatedLead._id.toString(),
      _id: updatedLead._id.toString()
    })
  } catch (error) {
    console.error('Contact PUT error:', error)
    return NextResponse.json(
      { error: 'Failed to update contact lead' },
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
    const collection = db.collection('contacts')

    const result = await collection.deleteOne({ _id: new ObjectId(id) })
    
    await client.close()
    
    if (result.deletedCount === 0) {
      return NextResponse.json(
        { error: 'Contact lead not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ message: 'Contact lead deleted successfully' })
  } catch (error) {
    console.error('Contact DELETE error:', error)
    return NextResponse.json(
      { error: 'Failed to delete contact lead' },
      { status: 500 }
    )
  }
}
