import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hash } from 'bcryptjs'
import crypto from 'crypto'
import { sendTempPasswordEmail } from '@/lib/email'

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json()

    if (!email || typeof email !== 'string') {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 })
    }

    const account = await prisma.flatAccount.findUnique({
      where: { email: email.toLowerCase().trim() },
      select: { id: true, flatNumber: true, status: true },
    })

    // Always return success to avoid email enumeration
    if (!account || account.status === 'blocked') {
      return NextResponse.json({ message: 'If an account exists with that email, a temporary password has been sent.' })
    }

    // Generate a random 8-character temporary password
    const tempPassword = crypto.randomBytes(4).toString('hex')
    const hashedPassword = await hash(tempPassword, 12)

    await prisma.flatAccount.update({
      where: { id: account.id },
      data: {
        password: hashedPassword,
        mustChangePassword: true,
      },
    })

    await sendTempPasswordEmail(email, account.flatNumber, tempPassword)

    return NextResponse.json({ message: 'If an account exists with that email, a temporary password has been sent.' })
  } catch (error) {
    console.error('Forgot password error:', error)
    return NextResponse.json({ error: 'Something went wrong. Please try again later.' }, { status: 500 })
  }
}
