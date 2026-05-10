import { NextResponse } from 'next/server'
import ExcelJS from 'exceljs'

export async function GET() {
  const workbook = new ExcelJS.Workbook()
  const sheet = workbook.addWorksheet('Books')

  // Headers - simplified: only Title, Author, Description (optional)
  sheet.columns = [
    { header: 'Title', key: 'title', width: 30 },
    { header: 'Author', key: 'author', width: 25 },
    { header: 'Description (optional)', key: 'description', width: 40 },
  ]

  // Style header row
  const headerRow = sheet.getRow(1)
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } }
  headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF059669' } }
  headerRow.alignment = { horizontal: 'center' }

  // Add sample row
  sheet.addRow({ title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', description: '' })

  const buffer = await workbook.xlsx.writeBuffer()

  return new NextResponse(buffer, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': 'attachment; filename="books_template.xlsx"',
    },
  })
}
