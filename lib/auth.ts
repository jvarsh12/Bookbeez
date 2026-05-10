import NextAuth, { AuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import { compare } from 'bcryptjs'
import { prisma } from '@/lib/prisma'

export const authOptions: AuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null

        const account = await prisma.flatAccount.findUnique({
          where: { email: credentials.email },
          include: { society: true, block: true },
        })

        if (!account) return null
        if (account.status === 'blocked') return null

        const isValid = await compare(credentials.password, account.password)
        if (!isValid) return null

        return {
          id: account.id,
          email: account.email,
          name: account.flatNumber,
          role: account.role,
          status: account.status,
          societyId: account.societyId,
          societyName: account.society.name,
          blockId: account.blockId,
          blockName: account.block.name,
          flatNumber: account.flatNumber,
          mustChangePassword: account.mustChangePassword,
        } as any
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger }) {
      if (user) {
        token.id = user.id
        token.role = (user as any).role
        token.status = (user as any).status
        token.societyId = (user as any).societyId
        token.societyName = (user as any).societyName
        token.blockId = (user as any).blockId
        token.blockName = (user as any).blockName
        token.flatNumber = (user as any).flatNumber
        token.mustChangePassword = (user as any).mustChangePassword
      }
      if (trigger === 'update') {
        token.mustChangePassword = false
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id
        ;(session.user as any).role = token.role
        ;(session.user as any).status = token.status
        ;(session.user as any).societyId = token.societyId
        ;(session.user as any).societyName = token.societyName
        ;(session.user as any).blockId = token.blockId
        ;(session.user as any).blockName = token.blockName
        ;(session.user as any).flatNumber = token.flatNumber
        ;(session.user as any).mustChangePassword = token.mustChangePassword
      }
      return session
    },
  },
  pages: {
    signIn: '/login',
  },
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  secret: process.env.NEXTAUTH_SECRET,
}

export default NextAuth(authOptions)
