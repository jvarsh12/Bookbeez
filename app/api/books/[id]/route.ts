import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const book = await prisma.book.findUnique({ where: { id: params.id } })
  if (!book || book.flatAccountId !== (session.user as any).id) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  const body = await req.json()
  const updated = await prisma.book.update({
    where: { id: params.id },
    data: {
      title: body.title ?? book.title,
      author: body.author ?? book.author,
      isbn: body.isbn ?? book.isbn,
      category: body.category ?? book.category,
      condition: body.condition ?? book.condition,
      description: body.description ?? book.description,
      isAvailable: body.isAvailable ?? book.isAvailable,
    },
  })

  return NextResponse.json(updated)
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const book = await prisma.book.findUnique({ where: { id: params.id } })
  if (!book || book.flatAccountId !== (session.user as any).id) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  await prisma.book.delete({ where: { id: params.id } })
  return NextResponse.json({ message: 'Deleted' })
}
