import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const flatAccountId = (session.user as any).id
  const { searchParams } = new URL(req.url)
  const view = searchParams.get('view') || 'given' // given or borrowed

  if (view === 'given') {
    // History of books I've given out (lent to others)
    const history = await prisma.borrowRequest.findMany({
      where: {
        book: { flatAccountId },
        status: { in: ['returned', 'approved', 'rejected'] },
      },
      include: {
        book: { select: { title: true, author: true } },
        borrower: {
          select: {
            name: true,
            avatarColor: true,
            flatAccount: { select: { flatNumber: true, block: { select: { name: true } } } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(history)
  } else {
    // History of books I've borrowed
    const history = await prisma.borrowRequest.findMany({
      where: {
        borrower: { flatAccountId },
        status: { in: ['returned', 'approved', 'rejected'] },
      },
      include: {
        book: {
          select: {
            title: true,
            author: true,
            flatAccount: { select: { flatNumber: true, block: { select: { name: true } } } },
          },
        },
        borrower: { select: { name: true, avatarColor: true } },
      },
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(history)
  }
}
