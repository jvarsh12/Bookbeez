'use client'
import Link from 'next/link'

const HOW_IT_WORKS = [
  { step: '1', icon: '📝', title: 'Register Your Flat', desc: 'Sign up with your society, block, and flat number. Verify your email to activate your account.' },
  { step: '2', icon: '👨‍👩‍👧‍👦', title: 'Add Family Members', desc: 'Add up to 4 family members (spouse + 2 kids). Each member gets their own profile.' },
  { step: '3', icon: '📖', title: 'List Your Books', desc: 'Add books you\'re willing to share — by title, author, and category.' },
  { step: '4', icon: '🔍', title: 'Browse & Borrow', desc: 'Discover books shared by neighbours. Request to borrow with a single click.' },
  { step: '5', icon: '⭐', title: 'Read, Return & Review', desc: 'Return on time to earn points. Write reviews to help the community.' },
]

const DOS = [
  'Return books on or before the due date',
  'Handle borrowed books with care',
  'Respond to borrow requests within 24 hours',
  'Write honest reviews after reading',
  'Keep your book listings up to date',
  'Be respectful and courteous to fellow residents',
]

const DONTS = [
  'Don\'t keep books beyond the borrow period',
  'Don\'t mark books as returned without the owner\'s consent',
  'Don\'t damage or write on borrowed books',
  'Don\'t share your login with people outside your flat',
  'Don\'t list books you\'re not willing to lend',
  'Don\'t create duplicate accounts for the same flat',
]

const FEATURES = [
  { icon: '🏠', title: 'Family Accounts', desc: 'One account per flat with up to 4 family members. Each member borrows independently.' },
  { icon: '📚', title: 'Catalogue & Discover', desc: 'List your books by category. Search and browse what your neighbours are sharing.' },
  { icon: '🤝', title: 'Borrow & Lend', desc: 'Request books, approve lending, and track borrows — all within the app.' },
  { icon: '🏆', title: 'Points & Leaderboard', desc: 'Earn points for early returns, lending, and reviews. Compete on the society leaderboard.' },
  { icon: '🏅', title: 'Badges & Achievements', desc: 'Unlock badges like Bookworm, Speed Reader, and Generous Lender.' },
  { icon: '🔔', title: 'Notifications', desc: 'Get notified about borrow requests, approvals, due dates, and points earned.' },
]

const STATS = [
  { value: '1 book', label: 'per member at a time' },
  { value: '4 members', label: 'max per flat' },
  { value: '7 days', label: 'default borrow period' },
  { value: '+20 pts', label: 'for early returns' },
]

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">📚</span>
            <span className="text-xl font-bold text-emerald-700">Bookbeez</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-gray-600">
            <a href="#features" className="hover:text-emerald-700 transition">Features</a>
            <a href="#how-it-works" className="hover:text-emerald-700 transition">How It Works</a>
            <a href="#guidelines" className="hover:text-emerald-700 transition">Guidelines</a>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm text-gray-600 hover:text-emerald-700 font-medium transition">
              Sign In
            </Link>
            <Link href="/register" className="bg-emerald-600 text-white text-sm px-5 py-2 rounded-lg font-medium hover:bg-emerald-700 transition">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-teal-50" />
        <div className="relative max-w-6xl mx-auto px-6 py-20 md:py-32">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-full px-4 py-1.5 text-sm text-emerald-700 font-medium mb-6">
              <span>🏘️</span> Built for residential communities
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 leading-tight mb-6">
              Share Books with Your{' '}
              <span className="text-emerald-600">Neighbours</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-500 mb-10 max-w-2xl mx-auto leading-relaxed">
              Turn your apartment community into a library. List your books, discover what your neighbours are reading, 
              borrow with a click, and build a culture of sharing — one book at a time.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/register" className="bg-emerald-600 text-white px-8 py-3.5 rounded-xl font-semibold text-lg hover:bg-emerald-700 transition shadow-lg shadow-emerald-200">
                Register Your Flat →
              </Link>
              <a href="#how-it-works" className="border-2 border-gray-200 text-gray-700 px-8 py-3.5 rounded-xl font-semibold text-lg hover:border-emerald-300 hover:text-emerald-700 transition">
                Learn More
              </a>
            </div>
          </div>
        </div>

        {/* Stats bar */}
        <div className="relative max-w-4xl mx-auto px-6 pb-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {STATS.map(s => (
              <div key={s.label} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 text-center">
                <div className="text-2xl font-bold text-emerald-600">{s.value}</div>
                <div className="text-sm text-gray-400 mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="bg-gray-50 py-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Everything You Need</h2>
            <p className="text-gray-500 text-lg max-w-2xl mx-auto">
              A complete book-sharing platform designed for apartment communities, with family accounts, gamification, and smart tracking.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map(f => (
              <div key={f.title} className="bg-white rounded-xl border border-gray-100 p-6 hover:shadow-md transition">
                <div className="text-3xl mb-3">{f.icon}</div>
                <h3 className="font-semibold text-gray-900 text-lg mb-2">{f.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">How It Works</h2>
            <p className="text-gray-500 text-lg">Five simple steps to start sharing books in your community.</p>
          </div>
          <div className="space-y-6">
            {HOW_IT_WORKS.map((item, i) => (
              <div key={item.step} className="flex gap-5 items-start">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center text-2xl">
                  {item.icon}
                </div>
                <div className="flex-1 pb-6 border-b border-gray-100 last:border-0">
                  <div className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-1">Step {item.step}</div>
                  <h3 className="font-semibold text-gray-900 text-lg mb-1">{item.title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Do's & Don'ts */}
      <section id="guidelines" className="bg-gray-50 py-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Community Guidelines</h2>
            <p className="text-gray-500 text-lg max-w-2xl mx-auto">
              A few simple rules to keep the book-sharing experience great for everyone.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Do's */}
            <div className="bg-white rounded-xl border border-green-100 p-8">
              <div className="flex items-center gap-2 mb-6">
                <span className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center text-green-600 font-bold text-lg">✓</span>
                <h3 className="text-xl font-bold text-green-700">Do&apos;s</h3>
              </div>
              <ul className="space-y-3">
                {DOS.map(d => (
                  <li key={d} className="flex items-start gap-3">
                    <span className="text-green-500 mt-0.5 flex-shrink-0">✔</span>
                    <span className="text-gray-600 text-sm">{d}</span>
                  </li>
                ))}
              </ul>
            </div>
            {/* Don'ts */}
            <div className="bg-white rounded-xl border border-red-100 p-8">
              <div className="flex items-center gap-2 mb-6">
                <span className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center text-red-600 font-bold text-lg">✗</span>
                <h3 className="text-xl font-bold text-red-700">Don&apos;ts</h3>
              </div>
              <ul className="space-y-3">
                {DONTS.map(d => (
                  <li key={d} className="flex items-start gap-3">
                    <span className="text-red-400 mt-0.5 flex-shrink-0">✘</span>
                    <span className="text-gray-600 text-sm">{d}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Points Breakdown */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Points & Rewards</h2>
            <p className="text-gray-500 text-lg">Earn points for good behaviour. Climb the leaderboard. Unlock badges.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { action: 'Return 3+ days early', pts: '+20', color: 'emerald' },
              { action: 'Return on time', pts: '+10', color: 'emerald' },
              { action: 'Lend a book', pts: '+10', color: 'emerald' },
              { action: 'List a new book', pts: '+5', color: 'emerald' },
              { action: 'Write a review', pts: '+5', color: 'emerald' },
              { action: 'Late return (per day)', pts: '-5', color: 'red' },
              { action: 'Very late 7+ days (per day)', pts: '-10', color: 'red' },
            ].map(r => (
              <div key={r.action} className={`flex items-center justify-between rounded-xl border p-4 ${
                r.color === 'red' ? 'border-red-100 bg-red-50' : 'border-emerald-100 bg-emerald-50'
              }`}>
                <span className="text-gray-700 text-sm">{r.action}</span>
                <span className={`font-bold text-lg ${r.color === 'red' ? 'text-red-600' : 'text-emerald-600'}`}>
                  {r.pts}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-emerald-600 py-20">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to Share?
          </h2>
          <p className="text-emerald-100 text-lg mb-8 max-w-xl mx-auto">
            Join your community&apos;s book-sharing network. It takes less than a minute to register.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register" className="bg-white text-emerald-700 px-8 py-3.5 rounded-xl font-semibold text-lg hover:bg-emerald-50 transition">
              Register Now
            </Link>
            <Link href="/login" className="border-2 border-white/50 text-white px-8 py-3.5 rounded-xl font-semibold text-lg hover:bg-white/10 transition">
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 py-10">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xl">📚</span>
              <span className="font-bold text-white">Bookbeez</span>
            </div>
            <p className="text-gray-400 text-sm">
              Share books. Build community. One neighbourhood at a time.
            </p>
            <p className="text-gray-500 text-xs">
              © {new Date().getFullYear()} Bookbeez
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
