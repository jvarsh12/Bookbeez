import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const title = searchParams.get('title')?.trim()
  const author = searchParams.get('author')?.trim()

  if (!title) {
    return NextResponse.json({ error: 'Title is required' }, { status: 400 })
  }

  try {
    // Search Open Library
    const query = new URLSearchParams({ title })
    if (author) query.set('author', author)
    query.set('limit', '1')
    query.set('fields', 'key,title,author_name,first_sentence,subject,cover_i,description,ratings_average,ratings_count')

    const res = await fetch(`https://openlibrary.org/search.json?${query}`, {
      signal: AbortSignal.timeout(8000),
    })

    if (!res.ok) {
      return NextResponse.json({ coverUrl: null, description: null, rating: null, ratingsCount: null })
    }

    const data = await res.json()
    const doc = data.docs?.[0]

    if (!doc) {
      return NextResponse.json({ coverUrl: null, description: null, rating: null, ratingsCount: null })
    }

    // Build cover URL from cover_i (Open Library cover ID)
    const coverUrl = doc.cover_i
      ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`
      : null

    // Ratings
    const rating = doc.ratings_average ? Math.round(doc.ratings_average * 10) / 10 : null
    const ratingsCount = doc.ratings_count || null

    // Get description: try first_sentence, then fetch work description
    let description: string | null = null

    if (doc.first_sentence?.length) {
      description = Array.isArray(doc.first_sentence) ? doc.first_sentence[0] : doc.first_sentence
    }

    // If no first_sentence, try fetching the work's description
    if (!description && doc.key) {
      try {
        const workRes = await fetch(`https://openlibrary.org${doc.key}.json`, {
          signal: AbortSignal.timeout(5000),
        })
        if (workRes.ok) {
          const workData = await workRes.json()
          if (typeof workData.description === 'string') {
            description = workData.description.slice(0, 500)
          } else if (workData.description?.value) {
            description = workData.description.value.slice(0, 500)
          }
        }
      } catch {
        // Ignore secondary fetch failures
      }
    }

    return NextResponse.json({ coverUrl, description, rating, ratingsCount })
  } catch {
    return NextResponse.json({ coverUrl: null, description: null, rating: null, ratingsCount: null })
  }
}
