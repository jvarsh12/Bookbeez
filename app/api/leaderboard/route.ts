import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const societyId = (session.user as any).societyId
  const { searchParams } = new URL(req.url)
  const period = searchParams.get('period') || 'all' // all, month

  // Get all members in the society
  const members = await prisma.familyMember.findMany({
    where: {
      flatAccount: { societyId, status: 'approved' },
      isActive: true,
    },
    select: {
      id: true,
      name: true,
      role: true,
      points: true,
      avatarColor: true,
      flatAccount: {
        select: {
          flatNumber: true,
          block: { select: { name: true } },
        },
      },
      badges: { select: { badgeType: true } },
      _count: {
        select: {
          borrowRequests: { where: { status: 'returned' } },
          bookReviews: true,
        },
      },
    },
    orderBy: { points: 'desc' },
  })

  // If monthly, we need to calculate points from this month's history
  let leaderboard = members
  if (period === 'month') {
    const startOfMonth = new Date()
    startOfMonth.setDate(1)
    startOfMonth.setHours(0, 0, 0, 0)

    const monthlyPoints = await prisma.pointsHistory.groupBy({
      by: ['memberId'],
      _sum: { points: true },
      where: { createdAt: { gte: startOfMonth } },
    })

    const monthlyMap = new Map(monthlyPoints.map(mp => [mp.memberId, mp._sum.points || 0]))

    leaderboard = members
      .map(m => ({
        ...m,
        monthlyPoints: monthlyMap.get(m.id) || 0,
      }))
      .sort((a, b) => b.monthlyPoints - a.monthlyPoints)
  }

  // Flat-level aggregation
  const flatScores = new Map<string, { flatNumber: string; blockName: string; totalPoints: number; memberCount: number }>()
  for (const m of members) {
    const key = `${m.flatAccount.block.name}-${m.flatAccount.flatNumber}`
    if (!flatScores.has(key)) {
      flatScores.set(key, {
        flatNumber: m.flatAccount.flatNumber,
        blockName: m.flatAccount.block.name,
        totalPoints: 0,
        memberCount: 0,
      })
    }
    const f = flatScores.get(key)!
    f.totalPoints += m.points
    f.memberCount += 1
  }

  const flatLeaderboard = Array.from(flatScores.values()).sort((a, b) => b.totalPoints - a.totalPoints)

  return NextResponse.json({ members: leaderboard, flats: flatLeaderboard })
}
