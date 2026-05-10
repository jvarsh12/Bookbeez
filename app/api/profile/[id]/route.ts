import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import fs from 'fs/promises'
import path from 'path'

// GET: public profile — visible to any logged-in user in the same society
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const isOwnProfile = (session.user as any).id === params.id

  const account = await prisma.flatAccount.findUnique({
    where: { id: params.id },
    select: {
      id: true,
      flatNumber: true,
      email: isOwnProfile,
      phone: isOwnProfile,
      bio: true,
      interests: true,
      avatarUrl: true,
      societyId: true,
      createdAt: true,
      society: { select: { name: true } },
      block: { select: { name: true } },
      members: {
        where: { isActive: true },
        select: { id: true, name: true, role: true, avatarColor: true, points: true },
        orderBy: { createdAt: 'asc' },
      },
      _count: { select: { books: true } },
    },
  })

  if (!account) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  // Only allow viewing profiles within the same society
  const viewerSocietyId = (session.user as any).societyId
  if (account.societyId !== viewerSocietyId) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  // Remove societyId from response (internal field)
  const { societyId, ...profile } = account
  return NextResponse.json(profile)
}

// PATCH: edit own profile (bio, interests, phone, avatarUrl)
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // Users can only edit their own profile
  if ((session.user as any).id !== params.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const contentType = req.headers.get('content-type') || ''

  // Handle image upload via multipart form
  if (contentType.includes('multipart/form-data')) {
    const formData = await req.formData()
    const file = formData.get('avatar') as File | null
    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 })
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ error: 'Invalid file type. Use JPEG, PNG, WebP or GIF.' }, { status: 400 })
    }

    // Validate file size (2MB max)
    if (file.size > 2 * 1024 * 1024) {
      return NextResponse.json({ error: 'File too large. Maximum size is 2MB.' }, { status: 400 })
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const ext = file.type.split('/')[1] === 'jpeg' ? 'jpg' : file.type.split('/')[1]
    const filename = `avatar-${params.id}.${ext}`
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'avatars')

    await fs.mkdir(uploadDir, { recursive: true })
    await fs.writeFile(path.join(uploadDir, filename), buffer)

    const avatarUrl = `/uploads/avatars/${filename}?t=${Date.now()}`
    await prisma.flatAccount.update({
      where: { id: params.id },
      data: { avatarUrl },
    })

    return NextResponse.json({ avatarUrl })
  }

  // Handle JSON body for profile fields
  const body = await req.json()
  const { bio, interests, phone } = body

  const data: any = {}
  if (bio !== undefined) data.bio = bio || null
  if (interests !== undefined) data.interests = interests || null
  if (phone !== undefined) data.phone = phone || null

  const updated = await prisma.flatAccount.update({
    where: { id: params.id },
    data,
    select: { id: true, bio: true, interests: true, phone: true },
  })

  return NextResponse.json(updated)
}
