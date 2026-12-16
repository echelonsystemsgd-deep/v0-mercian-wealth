import nodemailer, { type SendMailOptions } from 'nodemailer'
import { ImapFlow } from 'imapflow'

export interface GmailConfigStatus {
  configured: boolean
  user: string
  hasAppPassword: boolean
}

export function getGmailCredentials(): { user: string; pass: string } | null {
  const user = (process.env.GMAIL_USER || process.env.ADMIN_NOTIFY_EMAIL || 'mercianwealthgs@gmail.com').trim()
  const pass = (process.env.GMAIL_APP_PASSWORD || '').replace(/\s+/g, '').trim()
  if (!user || !pass) return null
  return { user, pass }
}

export function isGmailOutreachConfigured(): GmailConfigStatus {
  const user = (process.env.GMAIL_USER || process.env.ADMIN_NOTIFY_EMAIL || 'mercianwealthgs@gmail.com').trim()
  const pass = (process.env.GMAIL_APP_PASSWORD || '').replace(/\s+/g, '').trim()
  return {
    configured: Boolean(user && pass),
    user,
    hasAppPassword: Boolean(pass),
  }
}

const AUTO_REPLY_SUBJECT_RE =
  /^(autoresponse|auto-?reply|automatic reply|out of office|ooo|autoreply|delivery status|undeliverable|read:|not read:)\b/i

function isAutoReplySubject(subject?: string | null): boolean {
  if (!subject) return false
  return AUTO_REPLY_SUBJECT_RE.test(subject.trim())
}

function createSmtpTransport(user: string, pass: string) {
  return nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: { user, pass },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  })
}

function createImapClient(user: string, pass: string) {
  return new ImapFlow({
    host: 'imap.gmail.com',
    port: 993,
    secure: true,
    auth: { user, pass },
    logger: false,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  })
}

export async function verifyGmailConnection(): Promise<{
  ok: boolean
  smtpOk: boolean
  imapOk: boolean
  user: string
  error?: string
}> {
  const creds = getGmailCredentials()
  if (!creds) {
    return {
      ok: false,
      smtpOk: false,
      imapOk: false,
      user: isGmailOutreachConfigured().user,
      error: 'Missing GMAIL_APP_PASSWORD in Vercel Environment Variables (and .env.local).',
    }
  }

  let smtpOk = false
  let imapOk = false
  try {
    const transport = createSmtpTransport(creds.user, creds.pass)
    await transport.verify()
    smtpOk = true
  } catch (err: any) {
    return {
      ok: false,
      smtpOk: false,
      imapOk: false,
      user: creds.user,
      error: `Gmail SMTP auth failed: ${err?.message || 'Check your 16-char Google App Password'}`,
    }
  }

  const client = createImapClient(creds.user, creds.pass)
  try {
    await client.connect()
    imapOk = true
    await client.logout().catch(() => {})
  } catch (err: any) {
    try { client.close() } catch {}
    return {
      ok: false,
      smtpOk,
      imapOk: false,
      user: creds.user,
      error: `Gmail IMAP auth failed (check IMAP is enabled in Gmail Settings): ${err?.message || 'Connection failed'}`,
    }
  }

  return { ok: true, smtpOk, imapOk, user: creds.user }
}

export interface GmailRecipientInspection {
  checked: boolean
  alreadySentCount: number
  latestSentMessageId: string | null
  latestSentSubject: string | null
  hasReply: boolean
  replySubject: string | null
  replyDate: string | null
  hasBounce: boolean
  error?: string
}

/**
 * Inspects both [Gmail]/Sent Mail (anti-duplicate Day-1 guard + RFC Message-ID thread lookup)
 * and INBOX (live reply & bounce detector so we NEVER follow up after a prospect replies).
 */
export async function inspectGmailMailboxForRecipient(
  recipientEmail: string,
  sinceDate?: Date | null
): Promise<GmailRecipientInspection> {
  const empty: GmailRecipientInspection = {
    checked: false,
    alreadySentCount: 0,
    latestSentMessageId: null,
    latestSentSubject: null,
    hasReply: false,
    replySubject: null,
    replyDate: null,
    hasBounce: false,
  }

  const creds = getGmailCredentials()
  if (!creds || !recipientEmail) return empty

  const cleanEmail = recipientEmail.trim().toLowerCase()
  const client = createImapClient(creds.user, creds.pass)

  try {
    await client.connect()

    // 1. Check [Gmail]/Sent Mail for prior sends + Message-ID for true same-thread follow-ups
    try {
      const sentLock = await client.getMailboxLock('[Gmail]/Sent Mail')
      try {
        const sentUids = await client.search({ to: cleanEmail }, { uid: true })
        if (Array.isArray(sentUids) && sentUids.length > 0) {
          empty.alreadySentCount = sentUids.length
          const latestUid = sentUids[sentUids.length - 1]
          for await (const msg of client.fetch([latestUid], { envelope: true }, { uid: true })) {
            empty.latestSentMessageId = msg.envelope?.messageId || null
            empty.latestSentSubject = msg.envelope?.subject || null
          }
        }
      } finally {
        sentLock.release()
      }
    } catch {
      // Fallback mailbox name if non-UK Gmail label differs
    }

    // 2. Check INBOX for any reply from recipientEmail OR delivery bounce mentioning recipientEmail
    const inboxLock = await client.getMailboxLock('INBOX')
    try {
      const searchCriteria: Record<string, any> = { from: cleanEmail }
      if (sinceDate && Number.isFinite(sinceDate.getTime())) {
        searchCriteria.since = sinceDate
      }
      const replyUids = await client.search(searchCriteria, { uid: true })
      if (Array.isArray(replyUids) && replyUids.length > 0) {
        for await (const msg of client.fetch(replyUids, { envelope: true }, { uid: true })) {
          const subj = msg.envelope?.subject || null
          if (isAutoReplySubject(subj)) continue
          empty.hasReply = true
          empty.replySubject = subj
          empty.replyDate = msg.envelope?.date ? new Date(msg.envelope.date).toISOString() : null
        }
      }

      // Check delivery failure / mailer-daemon bounce notices
      const bounceCriteria: Record<string, any> = {
        from: 'mailer-daemon',
        body: cleanEmail,
      }
      if (sinceDate && Number.isFinite(sinceDate.getTime())) {
        bounceCriteria.since = sinceDate
      }
      const bounceUids = await client.search(bounceCriteria, { uid: true })
      if (Array.isArray(bounceUids) && bounceUids.length > 0) {
        empty.hasBounce = true
      }
    } finally {
      inboxLock.release()
    }

    empty.checked = true
    await client.logout().catch(() => {})
    return empty
  } catch (err: any) {
    try { client.close() } catch {}
    return {
      ...empty,
      checked: false,
      error: err?.message || 'IMAP inspection failed',
    }
  }
}

/**
 * Batch-checks INBOX once for replies from a list of contacted prospect emails (fast single IMAP session).
 */
export async function scanInboxForReplies(
  emails: Array<{ leadId: string; email: string; businessName: string; contactName: string; contactedAt?: string | null }>
): Promise<{
  ok: boolean
  checked: number
  replies: Array<{ leadId: string; email: string; businessName: string; contactName: string; subject: string | null; date: string | null }>
  bounces: Array<{ leadId: string; email: string; businessName: string }>
  error?: string
}> {
  const creds = getGmailCredentials()
  if (!creds) {
    return { ok: false, checked: 0, replies: [], bounces: [], error: 'Missing GMAIL_APP_PASSWORD' }
  }

  const client = createImapClient(creds.user, creds.pass)
  const replies: Array<{ leadId: string; email: string; businessName: string; contactName: string; subject: string | null; date: string | null }> = []
  const bounces: Array<{ leadId: string; email: string; businessName: string }> = []

  try {
    await client.connect()
    const lock = await client.getMailboxLock('INBOX')
    try {
      for (const item of emails) {
        const cleanEmail = item.email.trim().toLowerCase()
        if (!cleanEmail) continue
        const sinceDate = item.contactedAt ? new Date(item.contactedAt) : undefined
        const criteria: Record<string, any> = { from: cleanEmail }
        if (sinceDate && Number.isFinite(sinceDate.getTime())) criteria.since = sinceDate

        const uids = await client.search(criteria, { uid: true })
        if (Array.isArray(uids) && uids.length > 0) {
          let humanSubject: string | null = null
          let humanDate: string | null = null
          let foundHuman = false
          for await (const msg of client.fetch(uids, { envelope: true }, { uid: true })) {
            const subj = msg.envelope?.subject || null
            if (isAutoReplySubject(subj)) continue
            foundHuman = true
            humanSubject = subj
            humanDate = msg.envelope?.date ? new Date(msg.envelope.date).toISOString() : null
          }
          if (foundHuman) {
            replies.push({
              leadId: item.leadId,
              email: cleanEmail,
              businessName: item.businessName,
              contactName: item.contactName,
              subject: humanSubject,
              date: humanDate,
            })
            continue
          }
        }

        const bounceCriteria: Record<string, any> = { from: 'mailer-daemon', body: cleanEmail }
        if (sinceDate && Number.isFinite(sinceDate.getTime())) bounceCriteria.since = sinceDate
        const bounceUids = await client.search(bounceCriteria, { uid: true })
        if (Array.isArray(bounceUids) && bounceUids.length > 0) {
          bounces.push({ leadId: item.leadId, email: cleanEmail, businessName: item.businessName })
        }
      }
    } finally {
      lock.release()
    }
    await client.logout().catch(() => {})
    return { ok: true, checked: emails.length, replies, bounces }
  } catch (err: any) {
    try { client.close() } catch {}
    return { ok: false, checked: 0, replies: [], bounces: [], error: err?.message || 'IMAP scan failed' }
  }
}

/**
 * Sends a pure plain-text email through Gmail SMTP (no tracking pixels, no HTML logos).
 * Passes RFC In-Reply-To & References headers when following up inside the same Gmail thread.
 */
export async function sendPlainTextGmail(params: {
  to: string
  subject: string
  text: string
  inReplyTo?: string | null
  references?: string | null
}): Promise<{ ok: boolean; messageId?: string; error?: string }> {
  const creds = getGmailCredentials()
  if (!creds) {
    return { ok: false, error: 'Missing GMAIL_APP_PASSWORD in environment variables' }
  }

  try {
    const transport = createSmtpTransport(creds.user, creds.pass)
    const mailOptions: SendMailOptions = {
      from: `Gurtej Singh <${creds.user}>`,
      to: params.to.trim(),
      subject: params.subject.trim(),
      text: params.text,
    }
    if (params.inReplyTo) {
      mailOptions.inReplyTo = params.inReplyTo
      mailOptions.references = params.references || params.inReplyTo
    }

    const info = await transport.sendMail(mailOptions)
    return { ok: true, messageId: info.messageId || undefined }
  } catch (err: any) {
    return { ok: false, error: err?.message || 'Gmail SMTP send failed' }
  }
}
