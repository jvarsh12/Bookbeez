'use client'
import Link from 'next/link'

export default function PendingPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-md text-center">
        <div className="text-5xl mb-4">📧</div>
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Verify Your Email</h1>
        <p className="text-gray-500 mb-4">
          Please check your email and click the verification link to activate your account. Once verified, you can log in to the website.
        </p>
        <p className="text-gray-400 text-sm mb-6">
          Didn&apos;t receive the email? Check your spam folder or contact support.
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <Link href="/" className="flex-1 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition font-medium text-sm">
            ← Back to Home
          </Link>
          <Link href="/login" className="flex-1 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition font-medium text-sm">
            Go to Login
          </Link>
        </div>
      </div>
    </div>
  )
}
