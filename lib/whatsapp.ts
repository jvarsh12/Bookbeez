const accountSid = process.env.TWILIO_ACCOUNT_SID
const authToken = process.env.TWILIO_AUTH_TOKEN
const fromNumber = process.env.TWILIO_WHATSAPP_NUMBER

async function sendWhatsApp(to: string, body: string) {
  if (!accountSid || !authToken || !fromNumber) {
    console.warn('Twilio WhatsApp not configured, skipping message')
    return
  }

  // Normalize phone number: ensure it starts with + and has country code
  const normalizedTo = to.startsWith('+') ? to : `+${to.replace(/[\s-]/g, '')}`

  const url = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`
  const credentials = Buffer.from(`${accountSid}:${authToken}`).toString('base64')

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${credentials}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        From: `whatsapp:${fromNumber}`,
        To: `whatsapp:${normalizedTo}`,
        Body: body,
      }).toString(),
    })

    if (!res.ok) {
      const error = await res.json()
      console.error('Twilio WhatsApp error:', error.message || error)
    }
  } catch (error) {
    console.error('Failed to send WhatsApp message:', error)
  }
}

export async function sendBorrowRequestWhatsApp(
  ownerPhone: string,
  borrowerName: string,
  bookTitle: string,
  borrowId: string
) {
  const approveUrl = `${process.env.NEXTAUTH_URL}/borrow`
  const body =
    `📚 *Bookbeez — New Borrow Request*\n\n` +
    `${borrowerName} wants to borrow *"${bookTitle}"* from your library.\n\n` +
    `Tap below to approve or decline:\n${approveUrl}`
  await sendWhatsApp(ownerPhone, body)
}

export async function sendBorrowApprovedWhatsApp(
  borrowerPhone: string,
  bookTitle: string,
  ownerName: string,
  durationDays: number
) {
  const body =
    `✅ *Bookbeez — Request Approved!*\n\n` +
    `Your request to borrow *"${bookTitle}"* has been approved by ${ownerName}.\n\n` +
    `Please coordinate pickup. Due back in ${durationDays} days.`
  await sendWhatsApp(borrowerPhone, body)
}

export async function sendBookReturnedWhatsApp(
  ownerPhone: string,
  bookTitle: string,
  borrowerName: string
) {
  const body =
    `🔄 *Bookbeez — Book Returned*\n\n` +
    `*"${bookTitle}"* has been returned by ${borrowerName}. Your book is now available for others to borrow.`
  await sendWhatsApp(ownerPhone, body)
}
