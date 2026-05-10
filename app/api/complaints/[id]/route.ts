import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// POST: add message to complaint
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const flatAccountId = (session.user as any).id
  const body = await req.json()
  const { message } = body

  if (!message?.trim()) {
    return NextResponse.json({ error: 'Message is required' }, { status: 400 })
  }

  const complaint = await prisma.complaint.findUnique({ where: { id: params.id } })
  if (!complaint) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  // Only owner can reply
  if (complaint.flatAccountId !== flatAccountId) {
    return NextResponse.json({ error: 'Not authorized' }, { status: 403 })
  }

  await prisma.complaintMessage.create({
    data: {
      complaintId: params.id,
      senderType: 'user',
      message: message.trim(),
    },
  })

  await prisma.complaint.update({
    where: { id: params.id },
    data: { updatedAt: new Date() },
  })

  return NextResponse.json({ success: true })
}
