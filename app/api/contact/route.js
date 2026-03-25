import { NextRequest, NextResponse } from 'next/server'
import { MongoClient } from 'mongodb'

const uri = process.env.MONGO_URL

async function connectToMongo() {
  const client = new MongoClient(uri)
  await client.connect()
  const db = client.db(process.env.DB_NAME)
  return { client, db }
}

export async function POST(request) {
  try {
    const body = await request.json()
    const {
      name,
      email,
      phone,
      subject,
      service,
      message
    } = body

    // Validate required fields
    if (!name || !email || !phone || !subject || !message) {
      return NextResponse.json(
        { error: 'Missing required fields: name, email, phone, subject, message' },
        { status: 400 }
      )
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      )
    }

    // Validate phone number (basic validation)
    const phoneRegex = /^[0-9]{10}$/
    if (!phoneRegex.test(phone.replace(/\D/g, ''))) {
      return NextResponse.json(
        { error: 'Invalid phone number format' },
        { status: 400 }
      )
    }

    const { client, db } = await connectToMongo()
    const collection = db.collection('contacts')

    const contactLead = {
      name,
      email,
      phone,
      subject,
      service: service || 'General Inquiry',
      message,
      status: 'new', // new, contacted, converted, closed
      priority: 'normal', // low, normal, high, urgent
      createdAt: new Date(),
      updatedAt: new Date(),
      assignedTo: null,
      notes: []
    }

    const result = await collection.insertOne(contactLead)
    await client.close()
    
    return NextResponse.json({
      success: true,
      message: 'Contact form submitted successfully',
      leadId: result.insertedId.toString()
    }, { status: 201 })
  } catch (error) {
    console.error('Contact POST error:', error)
    return NextResponse.json(
      { error: 'Failed to submit contact form' },
      { status: 500 }
    )
  }
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const service = searchParams.get('service')
    const limit = parseInt(searchParams.get('limit')) || 50
    const page = parseInt(searchParams.get('page')) || 1
    const skip = (page - 1) * limit

    // Verify admin token for GET requests
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Authorization required' },
        { status: 401 }
      )
    }

    const token = authHeader.split(' ')[1]
    const JWT_SECRET = process.env.JWT_SECRET || 'voyage-travel-secret-key-2024'
    
    try {
      const jwt = require('jsonwebtoken')
      const decoded = jwt.verify(token, JWT_SECRET)
      if (!decoded || decoded.role !== 'admin') {
        return NextResponse.json(
          { error: 'Admin access required' },
          { status: 403 }
        )
      }
    } catch (error) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      )
    }

    const { client, db } = await connectToMongo()
    const collection = db.collection('contacts')

    // Build query
    const query = {}
    if (status && status !== 'all') {
      query.status = status
    }
    if (service && service !== 'all') {
      query.service = service
    }

    // Get leads
    const leads = await collection
      .find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .toArray()

    // Get total count
    const total = await collection.countDocuments(query)

    await client.close()

    return NextResponse.json({
      leads: leads.map(lead => ({
        ...lead,
        id: lead._id.toString(),
        _id: lead._id.toString()
      })),
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Contact GET error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch contact leads' },
      { status: 500 }
    )
  }
}
