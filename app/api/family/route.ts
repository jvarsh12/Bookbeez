import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const members = await prisma.familyMember.findMany({
    where: { flatAccountId: (session.user as any).id, isActive: true },
    orderBy: { createdAt: 'asc' },
    select: { id: true, name: true, role: true, avatarColor: true, points: true, age: true },
  })

  return NextResponse.json(members)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const flatAccountId = (session.user as any).id
  const body = await req.json()
  const { name, role, age } = body

  if (!name || !role) {
    return NextResponse.json({ error: 'Name and role are required' }, { status: 400 })
  }

  if (!['spouse', 'child'].includes(role)) {
    return NextResponse.json({ error: 'Invalid role' }, { status: 400 })
  }

  // Check max 4 members
  const count = await prisma.familyMember.count({
    where: { flatAccountId, isActive: true },
  })
  if (count >= 4) {
    return NextResponse.json({ error: 'Maximum 4 family members allowed' }, { status: 400 })
  }

  const colors = ['#EF4444', '#F59E0B', '#8B5CF6', '#EC4899', '#06B6D4', '#10B981']
  const avatarColor = colors[count % colors.length]

  const member = await prisma.familyMember.create({
    data: { name, role, age: age ? parseInt(age) : null, flatAccountId, avatarColor },
  })

  return NextResponse.json(member, { status: 201 })
}
