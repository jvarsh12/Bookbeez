import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { sendBorrowRequestWhatsApp } from '@/lib/whatsapp'
import { sendBorrowNotificationEmail } from '@/lib/email'

// GET: list borrow requests for current flat (as borrower or lender)
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const flatAccountId = (session.user as any).id
  const { searchParams } = new URL(req.url)
  const view = searchParams.get('view') || 'borrows' // borrows or lends

  let requests
  if (view === 'lends') {
    // Books others want to borrow from me
    requests = await prisma.borrowRequest.findMany({
      where: { book: { flatAccountId } },
      include: {
        book: { select: { title: true, author: true } },
        borrower: { select: { name: true, role: true, avatarColor: true, flatAccount: { select: { flatNumber: true, block: { select: { name: true } } } } } },
      },
      orderBy: { createdAt: 'desc' },
    })
  } else {
    // Books I'm borrowing
    requests = await prisma.borrowRequest.findMany({
      where: { borrower: { flatAccountId } },
      include: {
        book: { select: { title: true, author: true, flatAccount: { select: { flatNumber: true, block: { select: { name: true } } } } } },
        borrower: { select: { name: true, role: true, avatarColor: true } },
      },
      orderBy: { createdAt: 'desc' },
    })
  }

  return NextResponse.json(requests)
}

// POST: create a new borrow request
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const { bookId, borrowerMemberId, borrowDuration } = body

  if (!bookId || !borrowerMemberId) {
    return NextResponse.json({ error: 'Book and member are required' }, { status: 400 })
  }

  // Verify member belongs to this flat
  const member = await prisma.familyMember.findUnique({ where: { id: borrowerMemberId } })
  if (!member || member.flatAccountId !== (session.user as any).id) {
    return NextResponse.json({ error: 'Invalid member' }, { status: 400 })
  }

  // Check member doesn't already have an active borrow
  const activeBorrow = await prisma.borrowRequest.findFirst({
    where: { borrowerMemberId, status: { in: ['approved', 'pending', 'return_pending'] } },
  })
  if (activeBorrow) {
    return NextResponse.json({ error: 'This member already has an active borrow. Each member can borrow only 1 book at a time.' }, { status: 400 })
  }

  // Check book is available and not own book
  const book = await prisma.book.findUnique({
    where: { id: bookId },
    include: { flatAccount: true },
  })
  if (!book || !book.isAvailable) {
    return NextResponse.json({ error: 'Book is not available' }, { status: 400 })
  }
  if (book.flatAccountId === (session.user as any).id) {
    return NextResponse.json({ error: 'Cannot borrow your own book' }, { status: 400 })
  }

  const request = await prisma.borrowRequest.create({
    data: { bookId, borrowerMemberId, borrowDuration: borrowDuration || 7 },
  })

  // Notify book owner
  await prisma.notification.create({
    data: {
      flatAccountId: book.flatAccountId,
      type: 'borrow_request',
      title: 'New Borrow Request',
      message: `${member.name} wants to borrow "${book.title}"`,
    },
  })

  // Email notification to book owner
  if (book.flatAccount?.email) {
    sendBorrowNotificationEmail(book.flatAccount.email, 'there', member.name, book.title, 'request').catch(console.error)
  }

  // WhatsApp notification to book owner
  if (book.flatAccount?.phone) {
    sendBorrowRequestWhatsApp(book.flatAccount.phone, member.name, book.title, request.id).catch(console.error)
  }

  return NextResponse.json(request, { status: 201 })
}
