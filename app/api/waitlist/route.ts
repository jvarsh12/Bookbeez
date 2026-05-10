import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// POST: Join waitlist for a book
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const { bookId, memberId } = body

  if (!bookId || !memberId) {
    return NextResponse.json({ error: 'Book and member are required' }, { status: 400 })
  }

  // Verify member belongs to this flat
  const member = await prisma.familyMember.findUnique({ where: { id: memberId } })
  if (!member || member.flatAccountId !== (session.user as any).id) {
    return NextResponse.json({ error: 'Invalid member' }, { status: 400 })
  }

  // Check book exists and is not own book
  const book = await prisma.book.findUnique({ where: { id: bookId } })
  if (!book) {
    return NextResponse.json({ error: 'Book not found' }, { status: 404 })
  }
  if (book.flatAccountId === (session.user as any).id) {
    return NextResponse.json({ error: 'Cannot waitlist your own book' }, { status: 400 })
  }

  // Check if already on waitlist
  const existing = await prisma.waitlist.findUnique({
    where: { bookId_memberId: { bookId, memberId } },
  })
  if (existing) {
    return NextResponse.json({ error: 'Already on the waitlist for this book' }, { status: 400 })
  }

  await prisma.waitlist.create({
    data: { bookId, memberId },
  })

  // Notify book owner
  await prisma.notification.create({
    data: {
      flatAccountId: book.flatAccountId,
      type: 'borrow_request',
      title: 'Waitlist Request',
      message: `${member.name} has joined the waitlist for "${book.title}"`,
    },
  })

  return NextResponse.json({ message: 'Added to waitlist. You will be notified when the book becomes available.' }, { status: 201 })
}

// DELETE: Leave waitlist
export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const bookId = searchParams.get('bookId')
  const memberId = searchParams.get('memberId')

  if (!bookId || !memberId) {
    return NextResponse.json({ error: 'Book and member are required' }, { status: 400 })
  }

  await prisma.waitlist.deleteMany({
    where: { bookId, memberId },
  })

  return NextResponse.json({ message: 'Removed from waitlist' })
}
