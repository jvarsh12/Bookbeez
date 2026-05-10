import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

async function requireAdmin() {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any).role !== 'admin') return null
  return session
}

export async function GET() {
  const session = await requireAdmin()
  if (!session) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const societies = await prisma.society.findMany({
    include: {
      blocks: { orderBy: { name: 'asc' } },
      _count: { select: { flatAccounts: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json(societies)
}

export async function POST(req: NextRequest) {
  const session = await requireAdmin()
  if (!session) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body = await req.json()
  const { name, address, city, blocks } = body

  if (!name || !blocks || !Array.isArray(blocks) || blocks.length === 0) {
    return NextResponse.json({ error: 'Name and at least one block are required' }, { status: 400 })
  }

  const society = await prisma.society.create({
    data: {
      name,
      address,
      city,
      blocks: {
        create: blocks.map((b: string) => ({ name: b })),
      },
    },
    include: { blocks: true },
  })

  return NextResponse.json(society, { status: 201 })
}
