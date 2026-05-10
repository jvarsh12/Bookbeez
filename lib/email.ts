import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)
const from = process.env.EMAIL_FROM || 'Bookbeez <onboarding@resend.dev>'

export async function sendWelcomeEmail(email: string, name: string) {
  try {
    await resend.emails.send({
      from,
      to: email,
      subject: 'Welcome to Bookbeez — Registration Received',
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
          <div style="text-align: center; margin-bottom: 32px;">
            <span style="font-size: 48px;">📚</span>
            <h1 style="color: #059669; margin: 8px 0 0;">Bookbeez</h1>
          </div>
          <h2 style="color: #1f2937;">Welcome, ${name}!</h2>
          <p style="color: #4b5563; line-height: 1.6;">
            Thank you for registering on Bookbeez. Please verify your email address to activate your account.
          </p>
          <p style="color: #9ca3af; font-size: 12px; margin-top: 32px; text-align: center;">
            Bookbeez — Share books. Build community.
          </p>
        </div>
      `,
    })
  } catch (error) {
    console.error('Failed to send welcome email:', error)
  }
}

export async function sendVerificationEmail(email: string, name: string, verificationUrl: string) {
  try {
    await resend.emails.send({
      from,
      to: email,
      subject: 'Bookbeez — Verify Your Email Address',
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
          <div style="text-align: center; margin-bottom: 32px;">
            <span style="font-size: 48px;">📚</span>
            <h1 style="color: #059669; margin: 8px 0 0;">Bookbeez</h1>
          </div>
          <h2 style="color: #1f2937;">Hi ${name}, verify your email</h2>
          <p style="color: #4b5563; line-height: 1.6;">
            Thank you for registering on Bookbeez. Please click the button below to verify your email address and activate your account.
          </p>
          <div style="text-align: center; margin: 32px 0;">
            <a href="${verificationUrl}" style="background: #059669; color: white; padding: 12px 32px; border-radius: 8px; text-decoration: none; font-weight: 600;">
              Verify Email Address
            </a>
          </div>
          <p style="color: #4b5563; line-height: 1.6; font-size: 13px;">
            Once verified, you can log in and start sharing books with your neighbours.
          </p>
          <p style="color: #ef4444; font-size: 13px; line-height: 1.6;">
            This link expires in 24 hours. If you did not register, please ignore this email.
          </p>
          <p style="color: #9ca3af; font-size: 12px; margin-top: 32px; text-align: center;">
            Bookbeez — Share books. Build community.
          </p>
        </div>
      `,
    })
  } catch (error) {
    console.error('Failed to send verification email:', error)
  }
}

export async function sendApprovalEmail(email: string, name: string) {
  try {
    await resend.emails.send({
      from,
      to: email,
      subject: 'Your Bookbeez Account is Approved!',
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
          <div style="text-align: center; margin-bottom: 32px;">
            <span style="font-size: 48px;">📚</span>
            <h1 style="color: #059669; margin: 8px 0 0;">Bookbeez</h1>
          </div>
          <h2 style="color: #1f2937;">Good news, ${name}!</h2>
          <p style="color: #4b5563; line-height: 1.6;">
            Your account has been approved. You can now log in and start sharing books with your neighbours.
          </p>
          <div style="text-align: center; margin: 32px 0;">
            <a href="${process.env.NEXTAUTH_URL}/login" style="background: #059669; color: white; padding: 12px 32px; border-radius: 8px; text-decoration: none; font-weight: 600;">
              Log In Now
            </a>
          </div>
          <p style="color: #9ca3af; font-size: 12px; margin-top: 32px; text-align: center;">
            Bookbeez — Share books. Build community.
          </p>
        </div>
      `,
    })
  } catch (error) {
    console.error('Failed to send approval email:', error)
  }
}

export async function sendBorrowNotificationEmail(
  email: string,
  ownerName: string,
  borrowerName: string,
  bookTitle: string,
  type: 'request' | 'approved' | 'returned'
) {
  const subjects = {
    request: `New borrow request for "${bookTitle}"`,
    approved: `Your borrow request for "${bookTitle}" was approved!`,
    returned: `"${bookTitle}" has been returned`,
  }

  const messages = {
    request: `<strong>${borrowerName}</strong> would like to borrow <strong>"${bookTitle}"</strong> from your library.`,
    approved: `Great news! Your request to borrow <strong>"${bookTitle}"</strong> has been approved. Please coordinate with ${ownerName} for pickup.`,
    returned: `<strong>"${bookTitle}"</strong> has been marked as returned. Thank you for sharing!`,
  }

  try {
    await resend.emails.send({
      from,
      to: email,
      subject: subjects[type],
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
          <div style="text-align: center; margin-bottom: 32px;">
            <span style="font-size: 48px;">📚</span>
            <h1 style="color: #059669; margin: 8px 0 0;">Bookbeez</h1>
          </div>
          <p style="color: #4b5563; line-height: 1.6;">${messages[type]}</p>
          <div style="text-align: center; margin: 32px 0;">
            <a href="${process.env.NEXTAUTH_URL}/borrow" style="background: #059669; color: white; padding: 12px 32px; border-radius: 8px; text-decoration: none; font-weight: 600;">
              View in App
            </a>
          </div>
          <p style="color: #9ca3af; font-size: 12px; margin-top: 32px; text-align: center;">
            Bookbeez — Share books. Build community.
          </p>
        </div>
      `,
    })
  } catch (error) {
    console.error('Failed to send borrow notification email:', error)
  }
}

export async function sendTempPasswordEmail(email: string, flatNumber: string, tempPassword: string) {
  try {
    await resend.emails.send({
      from,
      to: email,
      subject: 'Bookbeez — Your Temporary Password',
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
          <div style="text-align: center; margin-bottom: 32px;">
            <span style="font-size: 48px;">📚</span>
            <h1 style="color: #059669; margin: 8px 0 0;">Bookbeez</h1>
          </div>
          <h2 style="color: #1f2937;">Password Reset</h2>
          <p style="color: #4b5563; line-height: 1.6;">
            Hi <strong>${flatNumber}</strong>, we received a request to reset your password.
          </p>
          <div style="background: #f0fdf4; border-radius: 8px; padding: 16px; margin: 24px 0; text-align: center;">
            <p style="color: #4b5563; margin: 0 0 8px;">Your temporary password is:</p>
            <p style="font-size: 24px; font-weight: bold; color: #059669; letter-spacing: 2px; margin: 0;">${tempPassword}</p>
          </div>
          <p style="color: #4b5563; line-height: 1.6;">
            Use this temporary password to log in. You will be asked to set a new password immediately after signing in.
          </p>
          <p style="color: #ef4444; font-size: 13px; line-height: 1.6;">
            If you did not request this, please ignore this email or contact your society admin.
          </p>
          <div style="text-align: center; margin: 32px 0;">
            <a href="${process.env.NEXTAUTH_URL}/login" style="background: #059669; color: white; padding: 12px 32px; border-radius: 8px; text-decoration: none; font-weight: 600;">
              Log In Now
            </a>
          </div>
          <p style="color: #9ca3af; font-size: 12px; margin-top: 32px; text-align: center;">
            Bookbeez — Share books. Build community.
          </p>
        </div>
      `,
    })
  } catch (error) {
    console.error('Failed to send temp password email:', error)
  }
}
