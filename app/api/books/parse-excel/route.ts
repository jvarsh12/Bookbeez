import { NextRequest, NextResponse } from 'next/server'
import ExcelJS from 'exceljs'

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const file = formData.get('file') as File
    if (!file) return NextResponse.json({ error: 'No file provided' }, { status: 400 })

    const arrayBuf = await file.arrayBuffer()
    const workbook = new ExcelJS.Workbook()
    // @ts-expect-error - Buffer type mismatch between Node.js and ExcelJS definitions
    await workbook.xlsx.load(Buffer.from(arrayBuf))

    const sheet = workbook.worksheets[0]
    if (!sheet) return NextResponse.json({ error: 'No worksheet found' }, { status: 400 })

    const headers: string[] = []
    const headerRow = sheet.getRow(1)
    headerRow.eachCell((cell, colNumber) => {
      headers[colNumber] = String(cell.value || '').trim().toLowerCase()
    })

    if (!headers.includes('title') || !headers.includes('author')) {
      return NextResponse.json({ error: 'File must have Title and Author columns' }, { status: 400 })
    }

    const rows: Record<string, string>[] = []
    sheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) return // skip header
      const record: Record<string, string> = {}
      row.eachCell((cell, colNumber) => {
        const header = headers[colNumber]
        if (header) record[header] = String(cell.value || '').trim()
      })
      if (record.title || record.author) rows.push(record)
    })

    return NextResponse.json(rows)
  } catch {
    return NextResponse.json({ error: 'Error parsing Excel file' }, { status: 400 })
  }
}
