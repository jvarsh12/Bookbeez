import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const member = await prisma.familyMember.findUnique({ where: { id: params.id } })
  if (!member || member.flatAccountId !== (session.user as any).id) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  const body = await req.json()
  const updated = await prisma.familyMember.update({
    where: { id: params.id },
    data: {
      name: body.name ?? member.name,
      age: body.age !== undefined ? body.age : member.age,
    },
  })

  return NextResponse.json(updated)
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const member = await prisma.familyMember.findUnique({ where: { id: params.id } })
  if (!member || member.flatAccountId !== (session.user as any).id) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  if (member.role === 'primary') {
    return NextResponse.json({ error: 'Cannot remove primary member' }, { status: 400 })
  }

  await prisma.familyMember.update({
    where: { id: params.id },
    data: { isActive: false },
  })

  return NextResponse.json({ message: 'Member removed' })
}
