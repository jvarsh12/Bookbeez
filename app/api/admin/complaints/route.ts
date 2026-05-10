import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET: list all complaints (admin)
export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any).role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const complaints = await prisma.complaint.findMany({
    include: {
      flatAccount: {
        select: {
          email: true,
          flatNumber: true,
          block: { select: { name: true } },
          society: { select: { name: true } },
          members: { where: { role: 'primary' }, select: { name: true }, take: 1 },
        },
      },
      messages: { orderBy: { createdAt: 'asc' } },
    },
    orderBy: { updatedAt: 'desc' },
  })

  return NextResponse.json(complaints)
}

// PATCH: update complaint status or reply (admin)
export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any).role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await req.json()
  const { id, status, message } = body

  if (!id) return NextResponse.json({ error: 'Complaint ID required' }, { status: 400 })

  if (status) {
    await prisma.complaint.update({
      where: { id },
      data: { status },
    })
  }

  if (message?.trim()) {
    await prisma.complaintMessage.create({
      data: {
        complaintId: id,
        senderType: 'admin',
        message: message.trim(),
      },
    })
    await prisma.complaint.update({
      where: { id },
      data: { updatedAt: new Date(), status: status || 'in_progress' },
    })
  }

  return NextResponse.json({ success: true })
}
