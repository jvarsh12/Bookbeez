import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { checkAndAwardBadges } from '@/lib/badges'
import { sendBorrowApprovedWhatsApp, sendBookReturnedWhatsApp } from '@/lib/whatsapp'
import { sendBorrowNotificationEmail } from '@/lib/email'

// PATCH: approve, reject, or return a borrow request
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const flatAccountId = (session.user as any).id
  const body = await req.json()
  const { action } = body // approve, reject, return

  const request = await prisma.borrowRequest.findUnique({
    where: { id: params.id },
    include: { book: { include: { flatAccount: true } }, borrower: true },
  })

  if (!request) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  if (action === 'approve') {
    // Only book owner can approve
    if (request.book.flatAccountId !== flatAccountId) {
      return NextResponse.json({ error: 'Only the book owner can approve' }, { status: 403 })
    }

    const now = new Date()
    const dueDate = new Date(now.getTime() + request.borrowDuration * 24 * 60 * 60 * 1000)

    await prisma.$transaction([
      prisma.borrowRequest.update({
        where: { id: params.id },
        data: { status: 'approved', borrowedAt: now, dueDate },
      }),
      prisma.book.update({ where: { id: request.bookId }, data: { isAvailable: false } }),
    ])

    // Award points to lender
    const ownerMembers = await prisma.familyMember.findFirst({
      where: { flatAccountId: request.book.flatAccountId, role: 'primary' },
    })
    if (ownerMembers) {
      await prisma.$transaction([
        prisma.familyMember.update({ where: { id: ownerMembers.id }, data: { points: { increment: 10 } } }),
        prisma.pointsHistory.create({
          data: { memberId: ownerMembers.id, points: 10, action: 'lend_book', details: `Lent "${request.book.title}"` },
        }),
      ])
    }

    // Notify borrower
    await prisma.notification.create({
      data: {
        flatAccountId: request.borrower.flatAccountId,
        memberId: request.borrowerMemberId,
        type: 'request_approved',
        title: 'Borrow Request Approved',
        message: `Your request for "${request.book.title}" has been approved. Due back in ${request.borrowDuration} days.`,
      },
    })

    // WhatsApp notification to borrower
    const borrowerAccount = await prisma.flatAccount.findUnique({ where: { id: request.borrower.flatAccountId }, select: { phone: true, email: true } })
    if (borrowerAccount?.phone) {
      const ownerName = ownerMembers?.name || 'the book owner'
      sendBorrowApprovedWhatsApp(borrowerAccount.phone, request.book.title, ownerName, request.borrowDuration).catch(console.error)
    }

    // Email notification to borrower
    if (borrowerAccount?.email) {
      const ownerName = ownerMembers?.name || 'the book owner'
      sendBorrowNotificationEmail(borrowerAccount.email, request.borrower.name, ownerName, request.book.title, 'approved').catch(console.error)
    }

    return NextResponse.json({ message: 'Approved' })
  }

  if (action === 'reject') {
    if (request.book.flatAccountId !== flatAccountId) {
      return NextResponse.json({ error: 'Only the book owner can reject' }, { status: 403 })
    }

    await prisma.borrowRequest.update({
      where: { id: params.id },
      data: { status: 'rejected' },
    })

    // Notify borrower
    await prisma.notification.create({
      data: {
        flatAccountId: request.borrower.flatAccountId,
        memberId: request.borrowerMemberId,
        type: 'request_rejected',
        title: 'Borrow Request Declined',
        message: `Your request for "${request.book.title}" was declined.`,
      },
    })

    // Email notification to borrower about rejection
    const rejectedBorrowerAccount = await prisma.flatAccount.findUnique({ where: { id: request.borrower.flatAccountId }, select: { email: true } })
    if (rejectedBorrowerAccount?.email) {
      sendBorrowNotificationEmail(rejectedBorrowerAccount.email, request.borrower.name, 'the book owner', request.book.title, 'returned').catch(console.error)
    }

    return NextResponse.json({ message: 'Rejected' })
  }

  if (action === 'request_return') {
    // Borrower requests return - notifies lender for approval
    const isBorrower = request.borrower.flatAccountId === flatAccountId
    if (!isBorrower) {
      return NextResponse.json({ error: 'Only the borrower can request a return' }, { status: 403 })
    }
    if (request.status !== 'approved') {
      return NextResponse.json({ error: 'Book is not currently borrowed' }, { status: 400 })
    }

    await prisma.borrowRequest.update({
      where: { id: params.id },
      data: { status: 'return_pending' },
    })

    // Notify the lender
    await prisma.notification.create({
      data: {
        flatAccountId: request.book.flatAccountId,
        type: 'borrow_request',
        title: 'Return Request',
        message: `${request.borrower.name} has returned "${request.book.title}" and is waiting for your confirmation.`,
      },
    })

    return NextResponse.json({ message: 'The lender has been notified of the return. The lender will confirm receipt of the book.' })
  }

  if (action === 'approve_return' || action === 'return') {
    // approve_return: Lender confirms the return requested by borrower
    // return: Lender directly marks the book as returned
    const isOwner = request.book.flatAccountId === flatAccountId
    const isBorrower = request.borrower.flatAccountId === flatAccountId

    if (action === 'approve_return') {
      if (!isOwner) {
        return NextResponse.json({ error: 'Only the book owner can approve a return' }, { status: 403 })
      }
      if (request.status !== 'return_pending') {
        return NextResponse.json({ error: 'No pending return to approve' }, { status: 400 })
      }
    }

    if (action === 'return') {
      if (!isOwner) {
        return NextResponse.json({ error: 'Only the book owner can mark as returned' }, { status: 403 })
      }
      if (request.status !== 'approved' && request.status !== 'return_pending') {
        return NextResponse.json({ error: 'Book is not currently borrowed' }, { status: 400 })
      }
    }

    const now = new Date()
    const dueDate = request.dueDate!

    await prisma.$transaction([
      prisma.borrowRequest.update({
        where: { id: params.id },
        data: { status: 'returned', returnedAt: now },
      }),
      prisma.book.update({ where: { id: request.bookId }, data: { isAvailable: true } }),
    ])

    // Calculate points for borrower
    const diffDays = Math.floor((now.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24))

    let points = 0
    let action_type = 'on_time_return'
    let details = ''

    if (diffDays <= -3) {
      points = 20
      action_type = 'early_return'
      details = `Returned "${request.book.title}" ${Math.abs(diffDays)} days early`
    } else if (diffDays <= 0) {
      points = 10
      action_type = 'on_time_return'
      details = `Returned "${request.book.title}" on time`
    } else if (diffDays <= 7) {
      points = -(diffDays * 5)
      action_type = 'late_return'
      details = `Returned "${request.book.title}" ${diffDays} days late (-5/day)`
    } else {
      points = -(7 * 5 + (diffDays - 7) * 10)
      action_type = 'late_return'
      details = `Returned "${request.book.title}" ${diffDays} days late (escalated penalty)`
    }

    await prisma.$transaction([
      prisma.familyMember.update({
        where: { id: request.borrowerMemberId },
        data: { points: { increment: points } },
      }),
      prisma.pointsHistory.create({
        data: { memberId: request.borrowerMemberId, points, action: action_type, details },
      }),
    ])

    // Notify both parties
    await prisma.notification.create({
      data: {
        flatAccountId: request.book.flatAccountId,
        type: 'points_earned',
        title: 'Book Returned',
        message: `"${request.book.title}" has been returned by ${request.borrower.name}.`,
      },
    })
    await prisma.notification.create({
      data: {
        flatAccountId: request.borrower.flatAccountId,
        memberId: request.borrowerMemberId,
        type: 'points_earned',
        title: `${points >= 0 ? '+' : ''}${points} Points`,
        message: details,
      },
    })

    // Check badges for the borrower
    await checkAndAwardBadges(request.borrowerMemberId)

    // WhatsApp notification to owner on return
    const ownerAccount = await prisma.flatAccount.findUnique({ where: { id: request.book.flatAccountId }, select: { phone: true, email: true } })
    if (ownerAccount?.phone) {
      sendBookReturnedWhatsApp(ownerAccount.phone, request.book.title, request.borrower.name).catch(console.error)
    }

    // Email notification to owner on return
    if (ownerAccount?.email) {
      sendBorrowNotificationEmail(ownerAccount.email, 'there', request.borrower.name, request.book.title, 'returned').catch(console.error)
    }

    return NextResponse.json({ message: 'Return confirmed. Book is now available.', points })
  }

  return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
}
