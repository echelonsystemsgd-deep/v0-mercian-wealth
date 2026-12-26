import crypto from 'crypto'
import { supabaseAdmin } from '@/lib/supabase/admin'

export interface VapidConfig {
  publicKey: string
  privateKey: string
  subject: string
}

let cachedVapid: VapidConfig | null = null

function base64UrlToBuffer(input: string): Buffer {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/')
  const padLen = (4 - (padded.length % 4)) % 4
  return Buffer.from(padded + '='.repeat(padLen), 'base64')
}

export function generateVapidKeys(): { publicKey: string; privateKey: string } {
  const ecdh = crypto.createECDH('prime256v1')
  ecdh.generateKeys()
  return {
    publicKey: ecdh.getPublicKey().toString('base64url'),
    privateKey: ecdh.getPrivateKey().toString('base64url'),
  }
}

function buildVapidJwt(endpoint: string, vapid: VapidConfig): string {
  const aud = new URL(endpoint).origin
  const exp = Math.floor(Date.now() / 1000) + 12 * 60 * 60

  const header = Buffer.from(JSON.stringify({ typ: 'JWT', alg: 'ES256' })).toString('base64url')
  const payload = Buffer.from(JSON.stringify({ aud, exp, sub: vapid.subject })).toString('base64url')
  const signingInput = `${header}.${payload}`

  const pubBuf = base64UrlToBuffer(vapid.publicKey)
  const privBuf = base64UrlToBuffer(vapid.privateKey)
  if (pubBuf.length !== 65 || pubBuf[0] !== 0x04 || privBuf.length !== 32) {
    throw new Error('Invalid VAPID P-256 key lengths')
  }

  const privateKeyObj = crypto.createPrivateKey({
    key: {
      kty: 'EC',
      crv: 'P-256',
      x: pubBuf.subarray(1, 33).toString('base64url'),
      y: pubBuf.subarray(33, 65).toString('base64url'),
      d: privBuf.toString('base64url'),
    },
    format: 'jwk',
  })

  const signature = crypto.sign('sha256', Buffer.from(signingInput), {
    key: privateKeyObj,
    dsaEncoding: 'ieee-p1363',
  })

  return `${signingInput}.${signature.toString('base64url')}`
}

/**
 * RFC 8291 Web Push message encryption (aes128gcm content encoding).
 * Compatible with Apple APNs (iOS 16.4+ PWA), Google FCM (Android/Chrome), and Mozilla Autopush.
 */
export function encryptWebPushPayload(
  payloadText: string,
  uaPublicKeyBase64Url: string,
  authSecretBase64Url: string
): Buffer {
  const uaPublic = base64UrlToBuffer(uaPublicKeyBase64Url)
  const authSecret = base64UrlToBuffer(authSecretBase64Url)

  const asEcdh = crypto.createECDH('prime256v1')
  asEcdh.generateKeys()
  const asPublic = asEcdh.getPublicKey()
  const ecdhSecret = asEcdh.computeSecret(uaPublic)

  const keyInfo = Buffer.concat([Buffer.from('WebPush: info\0', 'utf8'), uaPublic, asPublic])
  const ikm = Buffer.from(crypto.hkdfSync('sha256', ecdhSecret, authSecret, keyInfo, 32))

  const salt = crypto.randomBytes(16)
  const cek = Buffer.from(
    crypto.hkdfSync('sha256', ikm, salt, Buffer.from('Content-Encoding: aes128gcm\0', 'utf8'), 16)
  )
  const nonce = Buffer.from(
    crypto.hkdfSync('sha256', ikm, salt, Buffer.from('Content-Encoding: nonce\0', 'utf8'), 12)
  )

  // RFC 8188 final record delimiter byte (0x02)
  const plaintext = Buffer.concat([Buffer.from(payloadText, 'utf8'), Buffer.from([0x02])])
  const cipher = crypto.createCipheriv('aes-128-gcm', cek, nonce)
  const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()])
  const authTag = cipher.getAuthTag()

  const recordSizeBuf = Buffer.alloc(4)
  recordSizeBuf.writeUInt32BE(4096, 0)
  const idLenBuf = Buffer.from([asPublic.length])

  return Buffer.concat([salt, recordSizeBuf, idLenBuf, asPublic, ciphertext, authTag])
}

/**
 * Loads VAPID keys from environment variables first, falling back to the
 * RLS-locked public.admin_push_config table (service-role only).
 * Auto-generates and persists a keypair on first run if none exist yet.
 */
export async function getVapidConfig(): Promise<VapidConfig | null> {
  if (cachedVapid) return cachedVapid

  const envPub = process.env.VAPID_PUBLIC_KEY?.trim() || process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim()
  const envPriv = process.env.VAPID_PRIVATE_KEY?.trim()
  const envSub = process.env.VAPID_SUBJECT?.trim() || 'mailto:mercianwealthgs@gmail.com'

  if (envPub && envPriv) {
    cachedVapid = { publicKey: envPub, privateKey: envPriv, subject: envSub }
    return cachedVapid
  }

  if (!supabaseAdmin) return null

  const { data: existing } = await supabaseAdmin
    .from('admin_push_config')
    .select('vapid_public_key, vapid_private_key, vapid_subject')
    .eq('id', 'default')
    .maybeSingle()

  if (existing?.vapid_public_key && existing?.vapid_private_key) {
    cachedVapid = {
      publicKey: existing.vapid_public_key,
      privateKey: existing.vapid_private_key,
      subject: existing.vapid_subject || envSub,
    }
    return cachedVapid
  }

  const generated = generateVapidKeys()
  const { error: upsertErr } = await supabaseAdmin.from('admin_push_config').upsert(
    {
      id: 'default',
      vapid_public_key: generated.publicKey,
      vapid_private_key: generated.privateKey,
      vapid_subject: envSub,
    },
    { onConflict: 'id' }
  )

  if (upsertErr) {
    console.error('[web-push] Failed to persist VAPID keys:', upsertErr.message)
    return null
  }

  cachedVapid = {
    publicKey: generated.publicKey,
    privateKey: generated.privateKey,
    subject: envSub,
  }
  return cachedVapid
}

export interface PushDispatchResult {
  sent: number
  failed: number
  removed: number
  totalSubscriptions: number
}

/**
 * Sends a real OS lock-screen Web Push notification to all subscribed admin devices
 * (iPhone Add-to-Home-Screen PWA, Android Chrome, and Desktop browsers).
 */
export async function sendAdminPushNotification(params: {
  title: string
  body: string
  url?: string
  tag?: string
  userIds?: string[]
}): Promise<PushDispatchResult> {
  if (!supabaseAdmin) {
    return { sent: 0, failed: 0, removed: 0, totalSubscriptions: 0 }
  }

  const vapid = await getVapidConfig()
  if (!vapid) {
    return { sent: 0, failed: 0, removed: 0, totalSubscriptions: 0 }
  }

  let query = supabaseAdmin
    .from('admin_push_subscriptions')
    .select('id, endpoint, p256dh, auth')

  if (params.userIds && params.userIds.length > 0) {
    query = query.in('user_id', params.userIds)
  }

  const { data: subs, error } = await query
  if (error || !subs || subs.length === 0) {
    return { sent: 0, failed: 0, removed: 0, totalSubscriptions: 0 }
  }

  const payloadText = JSON.stringify({
    title: params.title.slice(0, 120),
    body: params.body.slice(0, 300),
    url: params.url || '/admin/live',
    tag: params.tag || `mercian-${Date.now()}`,
  })

  let sent = 0
  let failed = 0
  const expiredIds: string[] = []

  await Promise.allSettled(
    subs.map(async (sub: { id: string; endpoint: string; p256dh: string; auth: string }) => {
      try {
        const jwt = buildVapidJwt(sub.endpoint, vapid)
        const encryptedBody = encryptWebPushPayload(payloadText, sub.p256dh, sub.auth)

        const res = await fetch(sub.endpoint, {
          method: 'POST',
          headers: {
            Authorization: `vapid t=${jwt}, k=${vapid.publicKey}`,
            'Content-Encoding': 'aes128gcm',
            'Content-Type': 'application/octet-stream',
            TTL: '3600',
            Urgency: 'high',
            'Content-Length': String(encryptedBody.length),
          },
          body: new Uint8Array(encryptedBody),
        })

        if (res.status >= 200 && res.status < 300) {
          sent++
        } else if (res.status === 404 || res.status === 410) {
          expiredIds.push(sub.id)
        } else {
          failed++
        }
      } catch {
        failed++
      }
    })
  )

  if (expiredIds.length > 0) {
    await supabaseAdmin.from('admin_push_subscriptions').delete().in('id', expiredIds)
  }

  return {
    sent,
    failed,
    removed: expiredIds.length,
    totalSubscriptions: subs.length,
  }
}
