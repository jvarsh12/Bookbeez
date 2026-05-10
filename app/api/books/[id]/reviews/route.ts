import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { checkAndAwardBadges } from '@/lib/badges'

// GET reviews for a specific book
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const reviews = await prisma.bookReview.findMany({
    where: { bookId: params.id },
    orderBy: { createdAt: 'desc' },
    include: { member: { select: { name: true, avatarColor: true } } },
  })
  return NextResponse.json(reviews)
}

// POST a new review
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const flatAccountId = (session.user as any).id
  const body = await req.json()
  const { memberId, rating, comment } = body

  if (!memberId || !rating || rating < 1 || rating > 5) {
    return NextResponse.json({ error: 'Rating (1-5) and memberId required' }, { status: 400 })
  }

  // Verify member belongs to this flat
  const member = await prisma.familyMember.findFirst({
    where: { id: memberId, flatAccountId },
  })
  if (!member) return NextResponse.json({ error: 'Member not found' }, { status: 404 })

  // Check the book exists
  const book = await prisma.book.findUnique({ where: { id: params.id } })
  if (!book) return NextResponse.json({ error: 'Book not found' }, { status: 404 })

  // Can't review own book
  if (book.flatAccountId === flatAccountId) {
    return NextResponse.json({ error: 'Cannot review your own book' }, { status: 400 })
  }

  // Must have borrowed this book before
  const hasBorrowed = await prisma.borrowRequest.findFirst({
    where: { bookId: params.id, borrowerMemberId: memberId, status: 'returned' },
  })
  if (!hasBorrowed) {
    return NextResponse.json({ error: 'You can only review books you have borrowed and returned' }, { status: 400 })
  }

  // Upsert the review (one review per member per book)
  const review = await prisma.bookReview.upsert({
    where: { bookId_memberId: { bookId: params.id, memberId } },
    create: { bookId: params.id, memberId, rating, comment: comment || null },
    update: { rating, comment: comment || null },
  })

  // Award points for first review on this book by this member
  const existingPoints = await prisma.pointsHistory.findFirst({
    where: { memberId, action: 'review', details: { contains: params.id } },
  })
  if (!existingPoints) {
    await prisma.$transaction([
      prisma.familyMember.update({ where: { id: memberId }, data: { points: { increment: 5 } } }),
      prisma.pointsHistory.create({
        data: { memberId, points: 5, action: 'review', details: `Reviewed "${book.title}" [${params.id}]` },
      }),
    ])
  }

  // Check badges
  await checkAndAwardBadges(memberId)

  return NextResponse.json(review)
}
