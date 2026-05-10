import { NextRequest, NextResponse } from 'next/server'
import { hash, genSalt } from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { sendVerificationEmail } from '@/lib/email'
import crypto from 'crypto'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { email, password, name, phone, societyId, blockId, flatNumber } = body

    if (!email || !password || !name || !societyId || !blockId || !flatNumber) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 })
    }

    // Check if email already exists
    const existing = await prisma.flatAccount.findUnique({ where: { email } })
    if (existing) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 400 })
    }

    // Check if flat already registered
    const existingFlat = await prisma.flatAccount.findUnique({
      where: { societyId_blockId_flatNumber: { societyId, blockId, flatNumber } },
    })
    if (existingFlat) {
      return NextResponse.json({ error: 'This flat is already registered' }, { status: 400 })
    }

    const hashedPassword = await hash(password, 12)

    // Create flat account + primary family member in a transaction
    const account = await prisma.$transaction(async (tx) => {
      const flatAccount = await tx.flatAccount.create({
        data: {
          email,
          password: hashedPassword,
          phone,
          societyId,
          blockId,
          flatNumber,
          status: 'pending',
          role: 'user',
        },
      })

      await tx.familyMember.create({
        data: {
          name,
          role: 'primary',
          flatAccountId: flatAccount.id,
          avatarColor: '#3B82F6',
        },
      })

      return flatAccount
    })

    // Send verification email (non-blocking)
    const token = crypto.randomUUID()
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
    await prisma.emailVerification.create({
      data: { token, flatAccountId: account.id, expiresAt },
    })
    const verificationUrl = `${process.env.NEXTAUTH_URL}/verify-email?token=${token}`
    sendVerificationEmail(email, name, verificationUrl).catch(console.error)

    return NextResponse.json({ message: 'Registration successful! Please check your email to verify your address. Once verified, you can log in.' }, { status: 201 })
  } catch (error: any) {
    console.error('Registration error:', error)
    return NextResponse.json({ error: 'Registration failed' }, { status: 500 })
  }
}
