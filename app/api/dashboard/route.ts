import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const flatAccountId = (session.user as any).id
  const societyId = (session.user as any).societyId

  const twoDaysFromNow = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000)

  const [myBooks, myBorrows, myLends, totalBooksInSociety, totalMembers, account, pendingLendRequests, returnPendingRequests, pendingLendDetails, dueSoonBooks] = await Promise.all([
    prisma.book.count({ where: { flatAccountId } }),
    prisma.borrowRequest.count({ where: { borrower: { flatAccountId }, status: { in: ['approved', 'pending', 'return_pending'] } } }),
    prisma.borrowRequest.count({ where: { book: { flatAccountId }, status: { in: ['approved', 'return_pending'] } } }),
    prisma.book.count({ where: { flatAccount: { societyId }, isAvailable: true } }),
    prisma.familyMember.count({ where: { flatAccountId, isActive: true } }),
    prisma.flatAccount.findUnique({ where: { id: flatAccountId }, select: { phone: true } }),
    prisma.borrowRequest.count({ where: { book: { flatAccountId }, status: 'pending' } }),
    prisma.borrowRequest.count({ where: { book: { flatAccountId }, status: 'return_pending' } }),
    prisma.borrowRequest.findMany({
      where: { book: { flatAccountId }, status: { in: ['pending', 'return_pending'] } },
      include: {
        book: { select: { title: true } },
        borrower: { select: { name: true, flatAccount: { select: { flatNumber: true, block: { select: { name: true } } } } } },
      },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
    prisma.borrowRequest.findMany({
      where: {
        borrower: { flatAccountId },
        status: 'approved',
        dueDate: { lte: twoDaysFromNow },
      },
      include: {
        book: { select: { title: true, author: true } },
        borrower: { select: { name: true } },
      },
      orderBy: { dueDate: 'asc' },
    }),
  ])

  return NextResponse.json({ flatAccountId, phone: account?.phone || null, myBooks, myBorrows, myLends, totalBooksInSociety, totalMembers, pendingLendRequests, returnPendingRequests, pendingLendDetails, dueSoonBooks })
}
