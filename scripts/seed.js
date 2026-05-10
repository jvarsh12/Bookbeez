const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // Clean existing data
  await prisma.notification.deleteMany()
  await prisma.memberBadge.deleteMany()
  await prisma.pointsHistory.deleteMany()
  await prisma.bookReview.deleteMany()
  await prisma.borrowRequest.deleteMany()
  await prisma.book.deleteMany()
  await prisma.familyMember.deleteMany()
  await prisma.flatAccount.deleteMany()
  await prisma.block.deleteMany()
  await prisma.society.deleteMany()
  console.log('Cleaned existing data.')

  // Create a society with blocks
  const society = await prisma.society.create({
    data: {
      name: 'Green Valley Residency',
      address: '123 Main Road, Sector 45',
      city: 'Gurugram',
      blocks: {
        create: [
          { name: 'A' },
          { name: 'B' },
          { name: 'C' },
          { name: 'D' },
        ],
      },
    },
    include: { blocks: true },
  })
  console.log(`Created society: ${society.name} with blocks: ${society.blocks.map(b => b.name).join(', ')}`)

  const blockA = society.blocks.find(b => b.name === 'A')
  const blockB = society.blocks.find(b => b.name === 'B')
  const blockC = society.blocks.find(b => b.name === 'C')

  // Create second society
  const society2 = await prisma.society.create({
    data: {
      name: 'Sunrise Apartments',
      address: '456 Park Avenue',
      city: 'Noida',
      blocks: {
        create: [
          { name: 'Tower 1' },
          { name: 'Tower 2' },
        ],
      },
    },
    include: { blocks: true },
  })
  console.log(`Created society: ${society2.name}`)

  const hashedPassword = await bcrypt.hash('password123', 12)

  // Admin account
  const admin = await prisma.flatAccount.create({
    data: {
      email: 'rishi.varshney@gmail.com',
      password: hashedPassword,
      flatNumber: '101',
      societyId: society.id,
      blockId: blockA.id,
      status: 'approved',
      role: 'admin',
      members: {
        create: { name: 'Rishi Varshney', role: 'primary', avatarColor: '#3B82F6', points: 50 },
      },
    },
    include: { members: true },
  })
  console.log(`Created admin: ${admin.email}`)

  // User 1: Sharma family in Block A, Flat 201
  const user1 = await prisma.flatAccount.create({
    data: {
      email: 'sharma.family@test.com',
      password: hashedPassword,
      flatNumber: '201',
      phone: '9876543210',
      societyId: society.id,
      blockId: blockA.id,
      status: 'approved',
      role: 'user',
      members: {
        create: [
          { name: 'Rajesh Sharma', role: 'primary', avatarColor: '#3B82F6', points: 85 },
          { name: 'Priya Sharma', role: 'spouse', avatarColor: '#EC4899', points: 45 },
          { name: 'Arjun Sharma', role: 'child', age: 14, avatarColor: '#F59E0B', points: 30 },
          { name: 'Ananya Sharma', role: 'child', age: 10, avatarColor: '#8B5CF6', points: 20 },
        ],
      },
    },
    include: { members: true },
  })
  console.log(`Created user: ${user1.email} (Sharma family, 4 members)`)

  // User 2: Gupta family in Block B, Flat 302
  const user2 = await prisma.flatAccount.create({
    data: {
      email: 'gupta.family@test.com',
      password: hashedPassword,
      flatNumber: '302',
      phone: '9876543211',
      societyId: society.id,
      blockId: blockB.id,
      status: 'approved',
      role: 'user',
      members: {
        create: [
          { name: 'Amit Gupta', role: 'primary', avatarColor: '#10B981', points: 120 },
          { name: 'Neha Gupta', role: 'spouse', avatarColor: '#EF4444', points: 60 },
        ],
      },
    },
    include: { members: true },
  })
  console.log(`Created user: ${user2.email} (Gupta family, 2 members)`)

  // User 3: Patel family in Block C, Flat 105 (pending)
  const user3 = await prisma.flatAccount.create({
    data: {
      email: 'patel.family@test.com',
      password: hashedPassword,
      flatNumber: '105',
      societyId: society.id,
      blockId: blockC.id,
      status: 'pending',
      role: 'user',
      members: {
        create: [
          { name: 'Vikram Patel', role: 'primary', avatarColor: '#06B6D4' },
        ],
      },
    },
    include: { members: true },
  })
  console.log(`Created user: ${user3.email} (Patel family, pending approval)`)

  // User 4: Kumar family in Block A, Flat 401
  const user4 = await prisma.flatAccount.create({
    data: {
      email: 'kumar.family@test.com',
      password: hashedPassword,
      flatNumber: '401',
      phone: '9876543212',
      societyId: society.id,
      blockId: blockA.id,
      status: 'approved',
      role: 'user',
      members: {
        create: [
          { name: 'Suresh Kumar', role: 'primary', avatarColor: '#F97316', points: 70 },
          { name: 'Meena Kumar', role: 'spouse', avatarColor: '#A855F7', points: 35 },
          { name: 'Rahul Kumar', role: 'child', age: 12, avatarColor: '#14B8A6', points: 15 },
        ],
      },
    },
    include: { members: true },
  })
  console.log(`Created user: ${user4.email} (Kumar family, 3 members)`)

  // ---- Add BOOKS ----
  console.log('\nCreating books...')

  // Sharma family books (Block A, Flat 201)
  const sharmaBooks = await Promise.all([
    prisma.book.create({ data: { title: 'The Alchemist', author: 'Paulo Coelho', category: 'Fiction', condition: 'good', description: 'A story about following your dreams.', flatAccountId: user1.id } }),
    prisma.book.create({ data: { title: 'Sapiens', author: 'Yuval Noah Harari', category: 'Non-Fiction', condition: 'good', description: 'A brief history of humankind.', flatAccountId: user1.id } }),
    prisma.book.create({ data: { title: 'Harry Potter and the Philosopher\'s Stone', author: 'J.K. Rowling', category: 'Children', condition: 'fair', description: 'The boy who lived.', flatAccountId: user1.id } }),
    prisma.book.create({ data: { title: 'Atomic Habits', author: 'James Clear', category: 'Self-Help', condition: 'new', description: 'Tiny changes, remarkable results.', flatAccountId: user1.id } }),
    prisma.book.create({ data: { title: 'Wings of Fire', author: 'APJ Abdul Kalam', category: 'Biography', condition: 'good', description: 'Autobiography of India\'s missile man.', flatAccountId: user1.id } }),
  ])
  console.log(`  Sharma family: ${sharmaBooks.length} books`)

  // Gupta family books (Block B, Flat 302)
  const guptaBooks = await Promise.all([
    prisma.book.create({ data: { title: 'Clean Code', author: 'Robert C. Martin', category: 'Technology', condition: 'good', description: 'A handbook of agile software craftsmanship.', flatAccountId: user2.id } }),
    prisma.book.create({ data: { title: 'Thinking, Fast and Slow', author: 'Daniel Kahneman', category: 'Non-Fiction', condition: 'good', description: 'How we think and make decisions.', flatAccountId: user2.id } }),
    prisma.book.create({ data: { title: 'The Immortals of Meluha', author: 'Amish Tripathi', category: 'Fiction', condition: 'good', description: 'Shiva trilogy book 1.', flatAccountId: user2.id } }),
    prisma.book.create({ data: { title: 'Rich Dad Poor Dad', author: 'Robert Kiyosaki', category: 'Self-Help', condition: 'fair', description: 'What the rich teach their kids about money.', flatAccountId: user2.id } }),
  ])
  console.log(`  Gupta family: ${guptaBooks.length} books`)

  // Kumar family books (Block A, Flat 401)
  const kumarBooks = await Promise.all([
    prisma.book.create({ data: { title: 'A Brief History of Time', author: 'Stephen Hawking', category: 'Science', condition: 'good', description: 'From the Big Bang to black holes.', flatAccountId: user4.id } }),
    prisma.book.create({ data: { title: 'The Diary of a Young Girl', author: 'Anne Frank', category: 'Biography', condition: 'good', description: 'Anne Frank\'s diary during WWII.', flatAccountId: user4.id } }),
    prisma.book.create({ data: { title: 'Percy Jackson: The Lightning Thief', author: 'Rick Riordan', category: 'Children', condition: 'new', description: 'Greek mythology adventure.', flatAccountId: user4.id } }),
    prisma.book.create({ data: { title: 'India After Gandhi', author: 'Ramachandra Guha', category: 'History', condition: 'good', description: 'The history of the world\'s largest democracy.', flatAccountId: user4.id } }),
    prisma.book.create({ data: { title: 'The White Tiger', author: 'Aravind Adiga', category: 'Fiction', condition: 'fair', description: 'A darkly humorous novel set in India.', flatAccountId: user4.id } }),
    prisma.book.create({ data: { title: 'Ikigai', author: 'Hector Garcia & Francesc Miralles', category: 'Self-Help', condition: 'new', description: 'Japanese secret to a long and happy life.', flatAccountId: user4.id } }),
  ])
  console.log(`  Kumar family: ${kumarBooks.length} books`)

  // Admin books
  const adminBooks = await Promise.all([
    prisma.book.create({ data: { title: 'Zero to One', author: 'Peter Thiel', category: 'Non-Fiction', condition: 'new', description: 'Notes on startups, or how to build the future.', flatAccountId: admin.id } }),
    prisma.book.create({ data: { title: 'The Lean Startup', author: 'Eric Ries', category: 'Non-Fiction', condition: 'good', description: 'How today\'s entrepreneurs use continuous innovation.', flatAccountId: admin.id } }),
  ])
  console.log(`  Admin: ${adminBooks.length} books`)

  // ---- BORROW HISTORY ----
  console.log('\nCreating borrow history...')

  const rajesh = user1.members.find(m => m.name === 'Rajesh Sharma')
  const arjun = user1.members.find(m => m.name === 'Arjun Sharma')
  const amit = user2.members.find(m => m.name === 'Amit Gupta')
  const neha = user2.members.find(m => m.name === 'Neha Gupta')
  const suresh = user4.members.find(m => m.name === 'Suresh Kumar')
  const rahul = user4.members.find(m => m.name === 'Rahul Kumar')

  const now = new Date()
  const daysAgo = (d) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000)

  // Completed borrows (returned)
  await prisma.borrowRequest.create({
    data: {
      bookId: guptaBooks[0].id, borrowerMemberId: rajesh.id,
      status: 'returned', borrowDuration: 14,
      borrowedAt: daysAgo(30), dueDate: daysAgo(16), returnedAt: daysAgo(20),
    },
  })
  console.log('  Rajesh returned "Clean Code" early (+20 pts)')

  await prisma.borrowRequest.create({
    data: {
      bookId: sharmaBooks[0].id, borrowerMemberId: amit.id,
      status: 'returned', borrowDuration: 14,
      borrowedAt: daysAgo(25), dueDate: daysAgo(11), returnedAt: daysAgo(11),
    },
  })
  console.log('  Amit returned "The Alchemist" on time (+10 pts)')

  await prisma.borrowRequest.create({
    data: {
      bookId: kumarBooks[2].id, borrowerMemberId: arjun.id,
      status: 'returned', borrowDuration: 14,
      borrowedAt: daysAgo(20), dueDate: daysAgo(6), returnedAt: daysAgo(9),
    },
  })
  console.log('  Arjun returned "Percy Jackson" early (+20 pts)')

  await prisma.borrowRequest.create({
    data: {
      bookId: sharmaBooks[1].id, borrowerMemberId: suresh.id,
      status: 'returned', borrowDuration: 14,
      borrowedAt: daysAgo(20), dueDate: daysAgo(6), returnedAt: daysAgo(6),
    },
  })
  console.log('  Suresh returned "Sapiens" on time (+10 pts)')

  // Active borrows (currently borrowed)
  await prisma.borrowRequest.create({
    data: {
      bookId: guptaBooks[2].id, borrowerMemberId: rahul.id,
      status: 'approved', borrowDuration: 14,
      borrowedAt: daysAgo(5), dueDate: new Date(now.getTime() + 9 * 24 * 60 * 60 * 1000),
    },
  })
  await prisma.book.update({ where: { id: guptaBooks[2].id }, data: { isAvailable: false } })
  console.log('  Rahul is currently reading "The Immortals of Meluha"')

  await prisma.borrowRequest.create({
    data: {
      bookId: kumarBooks[5].id, borrowerMemberId: neha.id,
      status: 'approved', borrowDuration: 14,
      borrowedAt: daysAgo(3), dueDate: new Date(now.getTime() + 11 * 24 * 60 * 60 * 1000),
    },
  })
  await prisma.book.update({ where: { id: kumarBooks[5].id }, data: { isAvailable: false } })
  console.log('  Neha is currently reading "Ikigai"')

  // Pending request
  await prisma.borrowRequest.create({
    data: {
      bookId: sharmaBooks[3].id, borrowerMemberId: suresh.id,
      status: 'pending', borrowDuration: 14,
    },
  })
  console.log('  Suresh has a pending request for "Atomic Habits"')

  // ---- REVIEWS ----
  console.log('\nCreating reviews...')

  await prisma.bookReview.create({
    data: { bookId: guptaBooks[0].id, memberId: rajesh.id, rating: 5, comment: 'Must-read for every developer. Changed how I write code.' },
  })
  await prisma.bookReview.create({
    data: { bookId: sharmaBooks[0].id, memberId: amit.id, rating: 4, comment: 'Beautiful and inspiring. A bit philosophical but worth the read.' },
  })
  await prisma.bookReview.create({
    data: { bookId: kumarBooks[2].id, memberId: arjun.id, rating: 5, comment: 'Amazing! Can I borrow the next one too?' },
  })
  await prisma.bookReview.create({
    data: { bookId: sharmaBooks[1].id, memberId: suresh.id, rating: 5, comment: 'Fascinating perspective on human history. Highly recommended.' },
  })
  console.log('  Created 4 book reviews')

  // ---- POINTS HISTORY ----
  console.log('\nCreating points history...')

  const pointsEntries = [
    { memberId: rajesh.id, points: 20, action: 'early_return', details: 'Returned "Clean Code" 4 days early' },
    { memberId: rajesh.id, points: 5, action: 'list_book', details: 'Listed 5 books for sharing' },
    { memberId: rajesh.id, points: 5, action: 'review', details: 'Reviewed "Clean Code"' },
    { memberId: amit.id, points: 10, action: 'on_time_return', details: 'Returned "The Alchemist" on time' },
    { memberId: amit.id, points: 10, action: 'lend_book', details: 'Lent "Clean Code"' },
    { memberId: amit.id, points: 10, action: 'lend_book', details: 'Lent "The Immortals of Meluha"' },
    { memberId: amit.id, points: 5, action: 'review', details: 'Reviewed "The Alchemist"' },
    { memberId: arjun.id, points: 20, action: 'early_return', details: 'Returned "Percy Jackson" 3 days early' },
    { memberId: arjun.id, points: 5, action: 'review', details: 'Reviewed "Percy Jackson"' },
    { memberId: suresh.id, points: 10, action: 'on_time_return', details: 'Returned "Sapiens" on time' },
    { memberId: suresh.id, points: 5, action: 'list_book', details: 'Listed 6 books for sharing' },
    { memberId: suresh.id, points: 5, action: 'review', details: 'Reviewed "Sapiens"' },
  ]
  for (const entry of pointsEntries) {
    await prisma.pointsHistory.create({ data: entry })
  }
  console.log(`  Created ${pointsEntries.length} points history entries`)

  // ---- BADGES ----
  console.log('\nAwarding badges...')

  await prisma.memberBadge.create({ data: { memberId: rajesh.id, badgeType: 'first_borrow' } })
  await prisma.memberBadge.create({ data: { memberId: rajesh.id, badgeType: 'first_review' } })
  await prisma.memberBadge.create({ data: { memberId: amit.id, badgeType: 'first_borrow' } })
  await prisma.memberBadge.create({ data: { memberId: amit.id, badgeType: 'first_review' } })
  await prisma.memberBadge.create({ data: { memberId: amit.id, badgeType: 'century_club' } })
  await prisma.memberBadge.create({ data: { memberId: arjun.id, badgeType: 'first_borrow' } })
  await prisma.memberBadge.create({ data: { memberId: arjun.id, badgeType: 'first_review' } })
  await prisma.memberBadge.create({ data: { memberId: suresh.id, badgeType: 'first_borrow' } })
  await prisma.memberBadge.create({ data: { memberId: suresh.id, badgeType: 'first_review' } })
  await prisma.memberBadge.create({ data: { memberId: suresh.id, badgeType: 'generous_lender' } })
  console.log('  Awarded 10 badges across members')

  // ---- NOTIFICATIONS ----
  console.log('\nCreating sample notifications...')

  await prisma.notification.create({
    data: {
      flatAccountId: user1.id, memberId: rajesh.id,
      type: 'points_earned', title: '+20 Points',
      message: 'Returned "Clean Code" 4 days early', isRead: true,
    },
  })
  await prisma.notification.create({
    data: {
      flatAccountId: user1.id,
      type: 'borrow_request', title: 'New Borrow Request',
      message: 'Suresh Kumar wants to borrow "Atomic Habits"',
    },
  })
  await prisma.notification.create({
    data: {
      flatAccountId: user2.id,
      type: 'points_earned', title: 'Book Returned',
      message: '"The Immortals of Meluha" is being read by Rahul Kumar.',
    },
  })
  await prisma.notification.create({
    data: {
      flatAccountId: user4.id, memberId: suresh.id,
      type: 'points_earned', title: 'Badge Earned: Generous Lender',
      message: '🤝 You earned the "Generous Lender" badge!',
    },
  })
  console.log('  Created 4 sample notifications')

  console.log('\n========================================')
  console.log('  SEED COMPLETE — Sample Login Accounts')
  console.log('========================================')
  console.log('')
  console.log('  ADMIN:')
  console.log('    Email:    rishi.varshney@gmail.com')
  console.log('    Password: password123')
  console.log('')
  console.log('  USER 1 (Sharma family — 4 members, 5 books):')
  console.log('    Email:    sharma.family@test.com')
  console.log('    Password: password123')
  console.log('')
  console.log('  USER 2 (Gupta family — 2 members, 4 books):')
  console.log('    Email:    gupta.family@test.com')
  console.log('    Password: password123')
  console.log('')
  console.log('  USER 3 (Patel family — pending approval):')
  console.log('    Email:    patel.family@test.com')
  console.log('    Password: password123')
  console.log('')
  console.log('  USER 4 (Kumar family — 3 members, 6 books):')
  console.log('    Email:    kumar.family@test.com')
  console.log('    Password: password123')
  console.log('')
  console.log('  Total: 17 books, 4 completed borrows, 2 active')
  console.log('         borrows, 1 pending request, 4 reviews,')
  console.log('         10 badges, 12 points history entries')
  console.log('========================================')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
