import { prisma } from '@/lib/prisma'

interface BadgeDefinition {
  type: string
  label: string
  emoji: string
  check: (memberId: string) => Promise<boolean>
}

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    type: 'first_borrow',
    label: 'First Steps',
    emoji: '👣',
    check: async (memberId) => {
      const count = await prisma.borrowRequest.count({
        where: { borrowerMemberId: memberId, status: 'returned' },
      })
      return count >= 1
    },
  },
  {
    type: 'bookworm',
    label: 'Bookworm',
    emoji: '🐛',
    check: async (memberId) => {
      const count = await prisma.borrowRequest.count({
        where: { borrowerMemberId: memberId, status: 'returned' },
      })
      return count >= 10
    },
  },
  {
    type: 'speed_reader',
    label: 'Speed Reader',
    emoji: '⚡',
    check: async (memberId) => {
      const earlyReturns = await prisma.pointsHistory.count({
        where: { memberId, action: 'early_return' },
      })
      return earlyReturns >= 3
    },
  },
  {
    type: 'generous_lender',
    label: 'Generous Lender',
    emoji: '🤝',
    check: async (memberId) => {
      const member = await prisma.familyMember.findUnique({
        where: { id: memberId },
        select: { flatAccountId: true },
      })
      if (!member) return false
      const bookCount = await prisma.book.count({ where: { flatAccountId: member.flatAccountId } })
      return bookCount >= 5
    },
  },
  {
    type: 'critic',
    label: 'Literary Critic',
    emoji: '✍️',
    check: async (memberId) => {
      const reviewCount = await prisma.bookReview.count({ where: { memberId } })
      return reviewCount >= 5
    },
  },
  {
    type: 'century_club',
    label: 'Century Club',
    emoji: '💯',
    check: async (memberId) => {
      const member = await prisma.familyMember.findUnique({
        where: { id: memberId },
        select: { points: true },
      })
      return (member?.points || 0) >= 100
    },
  },
  {
    type: 'on_time_streak',
    label: 'Punctual Reader',
    emoji: '⏰',
    check: async (memberId) => {
      const onTime = await prisma.pointsHistory.count({
        where: { memberId, action: { in: ['on_time_return', 'early_return'] } },
      })
      return onTime >= 5
    },
  },
  {
    type: 'first_review',
    label: 'First Review',
    emoji: '⭐',
    check: async (memberId) => {
      const count = await prisma.bookReview.count({ where: { memberId } })
      return count >= 1
    },
  },
]

export async function checkAndAwardBadges(memberId: string): Promise<string[]> {
  const awarded: string[] = []

  for (const badge of BADGE_DEFINITIONS) {
    // Skip if already earned
    const existing = await prisma.memberBadge.findUnique({
      where: { memberId_badgeType: { memberId, badgeType: badge.type } },
    })
    if (existing) continue

    const earned = await badge.check(memberId)
    if (earned) {
      await prisma.memberBadge.create({
        data: { memberId, badgeType: badge.type },
      })
      awarded.push(badge.type)

      // Notify the member
      const member = await prisma.familyMember.findUnique({
        where: { id: memberId },
        select: { flatAccountId: true },
      })
      if (member) {
        await prisma.notification.create({
          data: {
            flatAccountId: member.flatAccountId,
            memberId,
            type: 'points_earned',
            title: `Badge Earned: ${badge.label}`,
            message: `${badge.emoji} You earned the "${badge.label}" badge!`,
          },
        })
      }
    }
  }

  return awarded
}

export function getBadgeInfo(type: string) {
  return BADGE_DEFINITIONS.find(b => b.type === type) || { type, label: type, emoji: '🏅' }
}
