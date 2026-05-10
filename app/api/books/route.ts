import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const flatAccountId = (session.user as any).id

  const books = await prisma.book.findMany({
    where: { flatAccountId },
    orderBy: { createdAt: 'desc' },
    include: {
      _count: { select: { borrowRequests: true, reviews: true } },
    },
  })

  return NextResponse.json(books)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const flatAccountId = (session.user as any).id
  const body = await req.json()
  const { title, author, isbn, category, condition, description, coverUrl, openLibraryRating } = body

  if (!title || !author || !category) {
    return NextResponse.json({ error: 'Title, author, and category are required' }, { status: 400 })
  }

  const book = await prisma.book.create({
    data: { title, author, isbn, category, condition: condition || 'good', description, coverUrl: coverUrl || null, openLibraryRating: openLibraryRating || null, flatAccountId },
  })

  // Award points: 5 for listing a book
  const memberId = req.headers.get('x-member-id')
  if (memberId) {
    const bookCount = await prisma.book.count({ where: { flatAccountId } })
    const points = bookCount === 1 ? 20 : 5 // 15 bonus for first book + 5 normal
    await prisma.$transaction([
      prisma.familyMember.update({ where: { id: memberId }, data: { points: { increment: points } } }),
      prisma.pointsHistory.create({
        data: { memberId, points, action: bookCount === 1 ? 'first_book' : 'list_book', details: `Listed "${title}"` },
      }),
    ])
  }

  return NextResponse.json(book, { status: 201 })
}
