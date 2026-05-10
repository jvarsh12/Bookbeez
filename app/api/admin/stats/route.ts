import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any).role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const [
    totalSocieties, totalUsers, pendingUsers, totalBooks, activeBorrows,
    topCategories, recentRegistrations, topLenders, borrowsByStatus,
  ] = await Promise.all([
    prisma.society.count(),
    prisma.flatAccount.count({ where: { role: 'user' } }),
    prisma.flatAccount.count({ where: { status: 'pending' } }),
    prisma.book.count(),
    prisma.borrowRequest.count({ where: { status: 'approved' } }),
    // Top categories
    prisma.book.groupBy({ by: ['category'], _count: { id: true }, orderBy: { _count: { id: 'desc' } }, take: 6 }),
    // Registrations in last 30 days grouped by date
    prisma.flatAccount.findMany({
      where: { createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } },
      select: { createdAt: true },
      orderBy: { createdAt: 'asc' },
    }),
    // Top lenders
    prisma.flatAccount.findMany({
      where: { role: 'user', status: 'approved' },
      select: {
        email: true, flatNumber: true,
        block: { select: { name: true } },
        _count: { select: { books: true } },
      },
      orderBy: { books: { _count: 'desc' } },
      take: 5,
    }),
    // Borrows by status
    prisma.borrowRequest.groupBy({ by: ['status'], _count: { id: true } }),
  ])

  // Group registrations by date
  const regByDate: Record<string, number> = {}
  recentRegistrations.forEach(r => {
    const d = r.createdAt.toISOString().split('T')[0]
    regByDate[d] = (regByDate[d] || 0) + 1
  })

  return NextResponse.json({
    totalSocieties, totalUsers, pendingUsers, totalBooks, activeBorrows,
    topCategories: topCategories.map(c => ({ category: c.category, count: c._count.id })),
    registrationTrend: Object.entries(regByDate).map(([date, count]) => ({ date, count })),
    topLenders: topLenders.map(l => ({
      name: `Flat ${l.flatNumber}, Block ${l.block.name}`,
      email: l.email,
      books: l._count.books,
    })),
    borrowsByStatus: borrowsByStatus.map(b => ({ status: b.status, count: b._count.id })),
  })
}
