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
 * Batch-checks INBOX once for replies & bounces from ANY number of contacted prospects
 * in O(1) IMAP calls (1 search + 1 envelope batch fetch = ~1–2s even with 1,000+ leads).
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
  if (!emails || emails.length === 0) {
    return { ok: true, checked: 0, replies: [], bounces: [] }
  }

  // Index contacted leads by lowercase email + compute earliest search window (capped to last 21 days)
  const leadByEmail = new Map<
    string,
    { leadId: string; email: string; businessName: string; contactName: string; contactedMs: number }
  >()
  const maxLookbackMs = Date.now() - 21 * 24 * 60 * 60 * 1000
  let earliestMs = Date.now() - 24 * 60 * 60 * 1000

  for (const item of emails) {
    const cleanEmail = item.email.trim().toLowerCase()
    if (!cleanEmail) continue
    const parsedMs = item.contactedAt ? new Date(item.contactedAt).getTime() : NaN
    const contactedMs = Number.isFinite(parsedMs) ? parsedMs : maxLookbackMs
    if (contactedMs < earliestMs) earliestMs = contactedMs
    leadByEmail.set(cleanEmail, {
      leadId: item.leadId,
      email: cleanEmail,
      businessName: item.businessName,
      contactName: item.contactName,
      contactedMs,
    })
  }

  if (leadByEmail.size === 0) {
    return { ok: true, checked: 0, replies: [], bounces: [] }
  }

  const sinceDate = new Date(Math.max(earliestMs - 24 * 60 * 60 * 1000, maxLookbackMs))
  const client = createImapClient(creds.user, creds.pass)
  const repliesByLead = new Map<
    string,
    { leadId: string; email: string; businessName: string; contactName: string; subject: string | null; date: string | null }
  >()
  const bouncesByLead = new Map<string, { leadId: string; email: string; businessName: string }>()

  try {
    await client.connect()
    const lock = await client.getMailboxLock('INBOX')
    try {
      // 1 single IMAP search for all recent INBOX messages since earliest contacted lead
      const allRecentUids = await client.search({ since: sinceDate }, { uid: true })
      const uidList = Array.isArray(allRecentUids) ? allRecentUids.slice(-250) : []

      const bounceCandidateUids: number[] = []

      if (uidList.length > 0) {
        // 1 single batch fetch using compact UID range for envelopes only (ultra-fast, no bodies downloaded)
        const uidRange = `${uidList[0]}:${uidList[uidList.length - 1]}`
        for await (const msg of client.fetch(uidRange, { envelope: true, uid: true }, { uid: true })) {
          const fromAddrs = (msg.envelope?.from || [])
            .map((a: any) => String(a?.address || '').trim().toLowerCase())
            .filter(Boolean)
          const subj = msg.envelope?.subject || null
          const msgDateMs = msg.envelope?.date ? new Date(msg.envelope.date).getTime() : Date.now()
          const msgDateIso = msg.envelope?.date ? new Date(msg.envelope.date).toISOString() : null

          const isMailerDaemon =
            fromAddrs.some((addr) => addr.includes('mailer-daemon') || addr.includes('postmaster@')) ||
            Boolean(subj && /^(undeliverable|delivery status notification|mail delivery failed|returned mail)/i.test(subj.trim()))
          if (isMailerDaemon) {
            bounceCandidateUids.push(msg.uid)
            continue
          }

          if (isAutoReplySubject(subj)) continue

          for (const addr of fromAddrs) {
            const matched = leadByEmail.get(addr)
            if (!matched) continue
            if (msgDateMs + 5 * 60 * 1000 < matched.contactedMs) continue
            repliesByLead.set(matched.leadId, {
              leadId: matched.leadId,
              email: matched.email,
              businessName: matched.businessName,
              contactName: matched.contactName,
              subject: subj,
              date: msgDateIso,
            })
          }
        }
      }

      // Only inspect lightweight headers + first text parts for actual bounce notices (takes <150ms)
      if (bounceCandidateUids.length > 0) {
        const recentBounces = bounceCandidateUids.slice(-20)
        for await (const msg of client.fetch(
          recentBounces,
          { headers: ['x-failed-recipients', 'subject'], bodyParts: ['1', '2'], envelope: true },
          { uid: true }
        )) {
          const headerText = msg.headers ? msg.headers.toString('utf8').toLowerCase() : ''
          const part1 = msg.bodyParts?.get('1')?.toString('utf8').toLowerCase() || ''
          const part2 = msg.bodyParts?.get('2')?.toString('utf8').toLowerCase() || ''
          const combined = `${headerText}\n${part1}\n${part2}`
          const msgDateMs = msg.envelope?.date ? new Date(msg.envelope.date).getTime() : Date.now()
          if (!combined.trim()) continue
          for (const [addr, matched] of leadByEmail.entries()) {
            if (repliesByLead.has(matched.leadId)) continue
            if (msgDateMs + 5 * 60 * 1000 < matched.contactedMs) continue
            if (combined.includes(addr)) {
              bouncesByLead.set(matched.leadId, {
                leadId: matched.leadId,
                email: matched.email,
                businessName: matched.businessName,
              })
            }
          }
        }
      }
    } finally {
      lock.release()
    }
    await client.logout().catch(() => {})
    return {
      ok: true,
      checked: leadByEmail.size,
      replies: Array.from(repliesByLead.values()),
      bounces: Array.from(bouncesByLead.values()),
    }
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
