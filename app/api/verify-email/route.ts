import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get('token')

  if (!token) {
    return NextResponse.json({ error: 'Missing token' }, { status: 400 })
  }

  const verification = await prisma.emailVerification.findUnique({
    where: { token },
    include: { flatAccount: true },
  })

  if (!verification) {
    return NextResponse.json({ error: 'Invalid or expired verification link' }, { status: 400 })
  }

  if (verification.expiresAt < new Date()) {
    return NextResponse.json({ error: 'This verification link has expired. Please request a new one.' }, { status: 400 })
  }

  if (verification.flatAccount.emailVerified) {
    return NextResponse.json({ message: 'Email already verified' })
  }

  await prisma.flatAccount.update({
    where: { id: verification.flatAccountId },
    data: { emailVerified: true, status: 'approved' },
  })

  // Clean up used token
  await prisma.emailVerification.delete({ where: { id: verification.id } })

  return NextResponse.json({ message: 'Email verified successfully' })
}
