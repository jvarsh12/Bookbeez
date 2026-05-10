import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET() {
  const societies = await prisma.society.findMany({
    where: { isActive: true },
    include: { blocks: { orderBy: { name: 'asc' } } },
    orderBy: { name: 'asc' },
  })
  return NextResponse.json(societies)
}
