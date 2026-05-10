import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const societyId = (session.user as any).societyId
  const flatAccountId = (session.user as any).id
  const { searchParams } = new URL(req.url)
  const bookId = searchParams.get('bookId')
  const search = searchParams.get('search') || ''
  const category = searchParams.get('category') || ''
  const block = searchParams.get('block') || ''
  const page = parseInt(searchParams.get('page') || '1', 10)
  const limit = parseInt(searchParams.get('limit') || '12', 10)
  const skip = (page - 1) * limit

  const where: any = {
    flatAccount: { societyId },
  }

  // If bookId is specified, return that specific book
  if (bookId) {
    where.id = bookId
  }

  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { author: { contains: search, mode: 'insensitive' } },
    ]
  }
  if (category) {
    where.category = category
  }
  if (block) {
    where.flatAccount = { ...where.flatAccount, blockId: block }
  }

  // For single book lookups, skip pagination
  if (bookId) {
    const books = await prisma.book.findMany({
      where,
      include: {
        flatAccount: { select: { id: true, flatNumber: true, block: { select: { name: true } } } },
        _count: { select: { reviews: true, waitlist: true } },
        reviews: { select: { rating: true } },
      },
    })
    const result = books.map(b => ({
      ...b,
      avgRating: b.reviews.length > 0 ? b.reviews.reduce((sum, r) => sum + r.rating, 0) / b.reviews.length : null,
      waitlistCount: b._count.waitlist,
      reviews: undefined,
    }))
    return NextResponse.json(result)
  }

  const [books, total] = await Promise.all([
    prisma.book.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
      include: {
        flatAccount: { select: { id: true, flatNumber: true, block: { select: { name: true } } } },
        _count: { select: { reviews: true, waitlist: true } },
        reviews: { select: { rating: true } },
      },
    }),
    prisma.book.count({ where }),
  ])

  const result = books.map(b => ({
    ...b,
    avgRating: b.reviews.length > 0 ? b.reviews.reduce((sum, r) => sum + r.rating, 0) / b.reviews.length : null,
    waitlistCount: b._count.waitlist,
    reviews: undefined,
  }))

  return NextResponse.json({ books: result, total, page, totalPages: Math.ceil(total / limit) })
}
