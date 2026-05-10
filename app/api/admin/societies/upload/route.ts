import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

function parseCSV(text: string): string[][] {
  const rows: string[][] = []
  let current = ''
  let inQuotes = false
  let row: string[] = []

  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (ch === '"') {
      if (inQuotes && text[i + 1] === '"') {
        current += '"'
        i++
      } else {
        inQuotes = !inQuotes
      }
    } else if (ch === ',' && !inQuotes) {
      row.push(current.trim())
      current = ''
    } else if ((ch === '\n' || ch === '\r') && !inQuotes) {
      if (current || row.length > 0) {
        row.push(current.trim())
        rows.push(row)
        row = []
        current = ''
      }
      if (ch === '\r' && text[i + 1] === '\n') i++
    } else {
      current += ch
    }
  }
  if (current || row.length > 0) {
    row.push(current.trim())
    rows.push(row)
  }
  return rows
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any).role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const formData = await req.formData()
  const file = formData.get('file') as File | null

  if (!file) {
    return NextResponse.json({ error: 'No file uploaded' }, { status: 400 })
  }

  const text = await file.text()
  const rows = parseCSV(text)

  if (rows.length < 2) {
    return NextResponse.json({ error: 'CSV must have a header row and at least one data row' }, { status: 400 })
  }

  // Skip header row
  const dataRows = rows.slice(1).filter(row => row.length >= 1 && row[0])
  let count = 0

  for (const row of dataRows) {
    const name = row[0]?.trim()
    const address = row[1]?.trim() || null
    const address2 = row[2]?.trim() || null
    const city = row[3]?.trim() || null
    const state = row[4]?.trim() || null
    const country = row[5]?.trim() || null
    const pincode = row[6]?.trim() || null
    const blocksStr = row[7]?.trim() || ''

    if (!name) continue

    const blockNames = blocksStr
      .split(',')
      .map(b => b.trim())
      .filter(Boolean)

    try {
      await prisma.society.create({
        data: {
          name,
          address,
          address2,
          city,
          state,
          country,
          pincode,
          blocks: {
            create: blockNames.map(b => ({ name: b })),
          },
        },
      })
      count++
    } catch (e: any) {
      // Skip duplicates
      console.error(`Skipping society "${name}": ${e.message}`)
    }
  }

  return NextResponse.json({ count, message: `Imported ${count} societies` })
}
