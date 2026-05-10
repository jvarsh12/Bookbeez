'use client'
import Sidebar from '@/components/Sidebar'

export default function GuidelinesPage() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-4 sm:p-8 pt-16 lg:pt-8">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-800 mb-6">Community Guidelines</h1>

        <div className="max-w-3xl space-y-6">
          {/* Disclaimer */}
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 sm:p-6">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xl">⚠️</span>
              <h2 className="text-lg font-semibold text-red-800">Disclaimer</h2>
            </div>
            <div className="text-sm text-red-700 space-y-2">
              <p>Bookbeez is merely a facilitator/platform that connects neighbours to share books. We are <strong>not responsible</strong> for any damage, loss, or consequences of any nature caused to users.</p>
              <p>Bookbeez shall <strong>not be held liable</strong> for any disputes, damages (direct or indirect), losses, or consequences arising from the use of this platform.</p>
              <p>Users are responsible for their own interactions and transactions on this platform.</p>
            </div>
          </div>

          {/* Do&apos;s */}
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 sm:p-6">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xl">✅</span>
              <h2 className="text-lg font-semibold text-green-800">Do&apos;s</h2>
            </div>
            <ul className="text-sm text-green-700 space-y-2 list-disc list-inside">
              <li>Return borrowed books within the agreed timeframe</li>
              <li>Handle books with care and return them in the <strong>same condition</strong> as received</li>
              <li>Notify the book owner immediately if you accidentally damage a book</li>
              <li>Keep your book listings updated (mark as unavailable if needed)</li>
              <li>Respond to borrow requests promptly (approve or reject within 24 hours)</li>
              <li>Write honest and constructive book reviews to help the community</li>
              <li>Use the complaint system for any issues - our admin team will help resolve them</li>
              <li>Encourage family members, especially children, to read and participate</li>
              <li>Respect the privacy of other users and their contact information</li>
            </ul>
          </div>

          {/* Don&apos;ts */}
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 sm:p-6">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xl">❌</span>
              <h2 className="text-lg font-semibold text-red-800">Don&apos;ts</h2>
            </div>
            <ul className="text-sm text-red-700 space-y-2 list-disc list-inside">
              <li><strong>Do not</strong> keep books beyond the due date without requesting an extension</li>
              <li><strong>Do not</strong> write in, highlight, or fold pages of borrowed books</li>
              <li><strong>Do not</strong> lend books that you have borrowed from someone else to a third party</li>
              <li><strong>Do not</strong> list books that are in poor condition without accurately marking them as such</li>
              <li><strong>Do not</strong> share personal contact details of other users without their consent</li>
              <li><strong>Do not</strong> misuse the platform for any commercial purposes</li>
              <li><strong>Do not</strong> submit false or misleading book reviews</li>
            </ul>
          </div>

          {/* Damage Policy */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 sm:p-6">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xl">📋</span>
              <h2 className="text-lg font-semibold text-amber-800">Damage Policy</h2>
            </div>
            <ul className="text-sm text-amber-700 space-y-2 list-disc list-inside">
              <li>Borrowers must return books in the <strong>same condition</strong> as they received them</li>
              <li>If a book is completely damaged or lost, the <strong>book owner has the right to collect any damages</strong> from the borrower</li>
              <li>Bookbeez will <strong>not intervene or be liable</strong> in any damage disputes between users</li>
              <li>Late returns may result in <strong>point deductions</strong> from your score</li>
              <li>Repeated late returns or damage reports may lead to account restrictions</li>
            </ul>
          </div>

          {/* Points System */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 sm:p-6">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xl">🏆</span>
              <h2 className="text-lg font-semibold text-blue-800">Points System</h2>
            </div>
            <div className="text-sm text-blue-700 space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="bg-white rounded-lg p-3">
                  <div className="font-medium">Early Return (3+ days early)</div>
                  <div className="text-green-600 font-bold">+20 points</div>
                </div>
                <div className="bg-white rounded-lg p-3">
                  <div className="font-medium">On-time Return</div>
                  <div className="text-green-600 font-bold">+10 points</div>
                </div>
                <div className="bg-white rounded-lg p-3">
                  <div className="font-medium">Lending a Book</div>
                  <div className="text-green-600 font-bold">+10 points</div>
                </div>
                <div className="bg-white rounded-lg p-3">
                  <div className="font-medium">Late Return</div>
                  <div className="text-red-600 font-bold">-5 to -10 points/day</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
