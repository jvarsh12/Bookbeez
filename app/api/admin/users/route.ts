import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { sendApprovalEmail } from '@/lib/email'

async function requireAdmin() {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any).role !== 'admin') return null
  return session
}

export async function GET() {
  const session = await requireAdmin()
  if (!session) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const users = await prisma.flatAccount.findMany({
    include: {
      society: true,
      block: true,
      members: { where: { isActive: true }, orderBy: { createdAt: 'asc' } },
      _count: { select: { books: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json(users)
}

export async function PATCH(req: NextRequest) {
  const session = await requireAdmin()
  if (!session) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body = await req.json()
  const { id, status } = body

  if (!id || !['approved', 'blocked', 'pending'].includes(status)) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }

  const user = await prisma.flatAccount.update({
    where: { id },
    data: { status },
    include: { members: { where: { role: 'primary' }, take: 1 } },
  })

  // Send approval email
  if (status === 'approved' && user.members.length > 0) {
    sendApprovalEmail(user.email, user.members[0].name).catch(console.error)
  }

  return NextResponse.json(user)
}

export async function PUT(req: NextRequest) {
  const session = await requireAdmin()
  if (!session) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body = await req.json()
  const { id, flatNumber, phone, email, bio, interests, blockId } = body

  if (!id) {
    return NextResponse.json({ error: 'User ID required' }, { status: 400 })
  }

  const data: any = {}
  if (flatNumber !== undefined) data.flatNumber = flatNumber
  if (phone !== undefined) data.phone = phone || null
  if (email !== undefined) data.email = email
  if (bio !== undefined) data.bio = bio || null
  if (interests !== undefined) data.interests = interests || null
  if (blockId !== undefined) data.blockId = blockId

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: 'No fields to update' }, { status: 400 })
  }

  try {
    const user = await prisma.flatAccount.update({
      where: { id },
      data,
      include: { society: true, block: true, members: { where: { isActive: true } } },
    })
    return NextResponse.json(user)
  } catch (error: any) {
    if (error.code === 'P2002') {
      return NextResponse.json({ error: 'Duplicate entry — email or flat number already exists' }, { status: 409 })
    }
    return NextResponse.json({ error: 'Update failed' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  const session = await requireAdmin()
  if (!session) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { searchParams } = new URL(req.url)
  const id = searchParams.get('id')

  if (!id) {
    return NextResponse.json({ error: 'User ID required' }, { status: 400 })
  }

  if ((session.user as any).id === id) {
    return NextResponse.json({ error: 'Cannot delete your own account' }, { status: 400 })
  }

  const user = await prisma.flatAccount.findUnique({ where: { id } })
  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 })
  }
  if (user.role === 'admin') {
    return NextResponse.json({ error: 'Cannot delete admin accounts' }, { status: 400 })
  }

  await prisma.flatAccount.delete({ where: { id } })

  return NextResponse.json({ success: true })
}
