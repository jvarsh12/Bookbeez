import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET: list complaints for current user
export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const flatAccountId = (session.user as any).id

  const complaints = await prisma.complaint.findMany({
    where: { flatAccountId },
    include: {
      messages: { orderBy: { createdAt: 'asc' } },
    },
    orderBy: { updatedAt: 'desc' },
  })

  return NextResponse.json(complaints)
}

// POST: create a new complaint
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const flatAccountId = (session.user as any).id
  const body = await req.json()
  const { subject, message } = body

  if (!subject?.trim() || !message?.trim()) {
    return NextResponse.json({ error: 'Subject and message are required' }, { status: 400 })
  }

  const complaint = await prisma.complaint.create({
    data: {
      flatAccountId,
      subject: subject.trim(),
      messages: {
        create: { senderType: 'user', message: message.trim() },
      },
    },
    include: { messages: true },
  })

  return NextResponse.json(complaint, { status: 201 })
}
