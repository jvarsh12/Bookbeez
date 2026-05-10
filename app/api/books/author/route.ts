import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const author = searchParams.get('author')?.trim()

  if (!author) {
    return NextResponse.json({ error: 'Author is required' }, { status: 400 })
  }

  try {
    // Search for the author on Open Library
    const searchRes = await fetch(
      `https://openlibrary.org/search/authors.json?q=${encodeURIComponent(author)}&limit=1`,
      { signal: AbortSignal.timeout(8000) }
    )

    if (!searchRes.ok) {
      return NextResponse.json({ bio: null, photoUrl: null, works: [] })
    }

    const searchData = await searchRes.json()
    const authorDoc = searchData.docs?.[0]

    if (!authorDoc) {
      return NextResponse.json({ bio: null, photoUrl: null, works: [] })
    }

    const authorKey = authorDoc.key // e.g. "OL123456A"

    // Fetch author details
    let bio: string | null = null
    let photoUrl: string | null = null
    let birthDate: string | null = null

    try {
      const authorRes = await fetch(
        `https://openlibrary.org/authors/${authorKey}.json`,
        { signal: AbortSignal.timeout(5000) }
      )
      if (authorRes.ok) {
        const authorData = await authorRes.json()
        // Bio can be a string or { type, value } object
        if (typeof authorData.bio === 'string') {
          bio = authorData.bio.slice(0, 1500)
        } else if (authorData.bio?.value) {
          bio = authorData.bio.value.slice(0, 1500)
        }
        // Strip markdown-style links from bio
        if (bio) {
          bio = bio.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        }
        birthDate = authorData.birth_date || null

        // Author photo
        if (authorData.photos?.length > 0) {
          const validPhoto = authorData.photos.find((p: number) => p > 0)
          if (validPhoto) {
            photoUrl = `https://covers.openlibrary.org/a/id/${validPhoto}-M.jpg`
          }
        }
      }
    } catch { /* ignore */ }

    // Fetch author's works
    interface WorkDoc {
      title: string
      covers?: number[]
      cover_id?: number
      first_publish_date?: string
    }
    let works: { title: string; coverUrl: string | null; year: number | null }[] = []
    try {
      const worksRes = await fetch(
        `https://openlibrary.org/authors/${authorKey}/works.json?limit=6`,
        { signal: AbortSignal.timeout(5000) }
      )
      if (worksRes.ok) {
        const worksData = await worksRes.json()
        works = (worksData.entries || []).slice(0, 6).map((w: WorkDoc) => {
          const coverId = w.covers?.[0] || w.cover_id
          const yearMatch = w.first_publish_date?.match(/\d{4}/)
          return {
            title: w.title,
            coverUrl: coverId && coverId > 0 ? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg` : null,
            year: yearMatch ? parseInt(yearMatch[0]) : null,
          }
        })
      }
    } catch { /* ignore */ }

    return NextResponse.json({
      name: authorDoc.name || author,
      bio,
      photoUrl,
      birthDate,
      works,
    })
  } catch {
    return NextResponse.json({ bio: null, photoUrl: null, works: [] })
  }
}
