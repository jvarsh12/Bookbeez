import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { compare, hash } from 'bcryptjs'

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { currentPassword, newPassword, forceChange } = await req.json()

  if (!newPassword) {
    return NextResponse.json({ error: 'New password is required' }, { status: 400 })
  }

  if (newPassword.length < 6) {
    return NextResponse.json({ error: 'New password must be at least 6 characters' }, { status: 400 })
  }

  const accountId = (session.user as any).id
  const account = await prisma.flatAccount.findUnique({
    where: { id: accountId },
    select: { password: true, mustChangePassword: true },
  })

  if (!account) {
    return NextResponse.json({ error: 'Account not found' }, { status: 404 })
  }

  // If force change (temp password flow), skip current password check
  if (forceChange && account.mustChangePassword) {
    const hashedPassword = await hash(newPassword, 12)
    await prisma.flatAccount.update({
      where: { id: accountId },
      data: { password: hashedPassword, mustChangePassword: false },
    })
    return NextResponse.json({ message: 'Password changed successfully' })
  }

  // Normal flow: verify current password
  if (!currentPassword) {
    return NextResponse.json({ error: 'Current password is required' }, { status: 400 })
  }

  const isValid = await compare(currentPassword, account.password)
  if (!isValid) {
    return NextResponse.json({ error: 'Current password is incorrect' }, { status: 400 })
  }

  const hashedPassword = await hash(newPassword, 12)
  await prisma.flatAccount.update({
    where: { id: accountId },
    data: { password: hashedPassword },
  })

  return NextResponse.json({ message: 'Password changed successfully' })
}
