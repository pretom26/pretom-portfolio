import { NextResponse } from 'next/server'
import { createHmac } from 'node:crypto'
import { isIP } from 'node:net'

import { Redis } from '@upstash/redis'
import { Ratelimit } from '@upstash/ratelimit'

import {
  buildRyuSystemPrompt,
  findCustomAnswer
} from '@/libs/ryu/knowledge'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 30

const MAX_MESSAGE_LENGTH = 1000
const MAX_BODY_BYTES = 8192

class RyuError extends Error {
  constructor(
    message: string,
    public status: number,
    public retryAfter?: number
  ) {
    super(message)
  }
}

// Initialize rate limiters only when needed.

let limiters:
  | {
      visitor: Ratelimit
      aiBudget: Ratelimit
    }
  | undefined

function getLimiters() {
  if (limiters) return limiters

  const redis = Redis.fromEnv()
  const environment = process.env.VERCEL_ENV ?? 'local'

  limiters = {
    visitor: new Ratelimit({
      redis,
      limiter: Ratelimit.fixedWindow(6, '1 m'),
      prefix: `ryu:${environment}:visitor`,
      analytics: false,
      timeout: 3000
    }),

    aiBudget: new Ratelimit({
      redis,
      limiter: Ratelimit.fixedWindow(50, '1 d'),
      prefix: `ryu:${environment}:ai-budget`,
      analytics: false,
      timeout: 3000
    })
  }

  return limiters
}

// Return JSON without browser or CDN caching.

function json(
  body: Record<string, unknown>,
  status = 200,
  retryAfter?: number
) {
  const headers: Record<string, string> = {
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  }

  if (retryAfter !== undefined) {
    headers['Retry-After'] = String(retryAfter)
  }

  return NextResponse.json(body, {
    status,
    headers
  })
}

// Restrict requests to approved website origins.

function validateOrigin(request: Request): string {
  const origin = request.headers.get('origin')

  const allowedOrigins = (
    process.env.RYU_ALLOWED_ORIGINS ?? ''
  )
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean)

  if (!origin || !allowedOrigins.includes(origin)) {
    throw new RyuError('Request origin is not allowed.', 403)
  }

  return new URL(origin).hostname
}

// Generate a pseudonymous visitor identifier.

function getVisitorIdentifier(request: Request): string {
  const secret = process.env.RYU_IP_HASH_SECRET

  if (!secret || secret.length < 32) {
    throw new RyuError('Assistant unavailable.', 503)
  }

  let ip = 'local'

  if (process.env.VERCEL === '1') {
    const forwarded = request.headers
      .get('x-forwarded-for')
      ?.split(',')[0]
      ?.trim()

    ip = forwarded && isIP(forwarded)
      ? forwarded
      : 'unknown'
  }

  return createHmac('sha256', secret)
    .update(ip)
    .digest('hex')
}

// Read a bounded JSON request body.

async function readBody(request: Request): Promise<unknown> {
  const contentType = request.headers
    .get('content-type')
    ?.split(';')[0]
    ?.trim()
    ?.toLowerCase()

  if (contentType !== 'application/json') {
    throw new RyuError('Invalid content type.', 415)
  }

  const contentLength = Number(
    request.headers.get('content-length') ?? 0
  )

  if (contentLength > MAX_BODY_BYTES) {
    throw new RyuError('Request is too large.', 413)
  }

  const reader = request.body?.getReader()

  if (!reader) {
    throw new RyuError('Missing request body.', 400)
  }

  const decoder = new TextDecoder()
  let text = ''
  let bytes = 0

  while (true) {
    const { done, value } = await reader.read()

    if (done) break

    bytes += value.byteLength

    if (bytes > MAX_BODY_BYTES) {
      await reader.cancel()

      throw new RyuError('Request is too large.', 413)
    }

    text += decoder.decode(value, { stream: true })
  }

  text += decoder.decode()

  try {
    return JSON.parse(text)
  } catch {
    throw new RyuError('Invalid JSON request.', 400)
  }
}

// Enforce rate limits and reject Redis timeouts.

async function checkRateLimit(
  limiter: Ratelimit,
  identifier: string,
  message: string
) {
  const result = await limiter.limit(identifier)

  if (result.reason === 'timeout') {
    throw new RyuError(
      'Security service temporarily unavailable.',
      503
    )
  }

  if (!result.success) {
    const retryAfter = Math.max(
      1,
      Math.ceil((result.reset - Date.now()) / 1000)
    )

    throw new RyuError(message, 429, retryAfter)
  }
}

// Verify Cloudflare Turnstile on the server.

async function verifyTurnstile(
  token: string,
  expectedHostname: string
): Promise<boolean> {
  const secret = process.env.RYU_TURNSTILE_SECRET_KEY

  if (!secret) {
    throw new RyuError(
      'Security service is not configured.',
      503
    )
  }

  const response = await fetch(
    'https://challenges.cloudflare.com/turnstile/v0/siteverify',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams({
        secret,
        response: token
      }),
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(5000)
    }
  )

  if (!response.ok) {
    console.error('Ryu AI service status:', response.status)

    throw new RyuError(
      `Ryu is temporarily unavailable. Diagnostic code: AI-${response.status}`,
      503
    )
  }

  const result = await response.json() as {
    success?: boolean
    hostname?: string
    action?: string
  }

  return (
    result.success === true &&
    result.hostname === expectedHostname &&
    result.action === 'ryu_chat'
  )
}

// Generate a response using Cloudflare Workers AI.

async function generateAIResponse(
  message: string
): Promise<string> {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID
  const apiToken = process.env.CLOUDFLARE_AI_API_TOKEN

  const model =
    process.env.RYU_AI_MODEL ??
    '@cf/google/gemma-4-26b-a4b-it'

  if (
    !accountId ||
    !/^[a-f0-9]{32}$/i.test(accountId) ||
    !apiToken
  ) {
    throw new RyuError('AI service is not configured.', 503)
  }

  const endpoint =
    `https://api.cloudflare.com/client/v4/accounts/` +
    `${accountId}/ai/v1/chat/completions`

  const response = await fetch(endpoint, {
    method: 'POST',

    headers: {
      Authorization: `Bearer ${apiToken}`,
      'Content-Type': 'application/json'
    },

    body: JSON.stringify({
      model,

      messages: [
        {
          role: 'system',
          content: buildRyuSystemPrompt()
        },
        {
          role: 'user',
          content: message
        }
      ],

      temperature: 0.2,
      max_completion_tokens: 600,
      chat_template_kwargs: {
        enable_thinking: false
      },
      stream: false
    }),

    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(15000)
  })

  if (!response.ok) {
    console.error('Ryu AI service status:', response.status)

    throw new RyuError(
      'Ryu is temporarily unavailable. Please try again later.',
      503
    )
  }

  const result = await response.json() as {
    choices?: Array<{
      message?: {
        content?: string
      }
    }>
  }

  const content = result.choices?.[0]?.message?.content

  if (typeof content !== 'string' || !content.trim()) {
    throw new RyuError('No AI response received.', 503)
  }

  return content.trim()
}

// Main API endpoint.

export async function POST(request: Request) {
  try {
    // Global enable/disable switch.

    if (process.env.RYU_AI_ENABLED !== 'true') {
      return json(
        {
          error: 'Ryu is currently offline.'
        },
        503
      )
    }

    // Validate request origin.

    const hostname = validateOrigin(request)

    // Validate incoming data.

    const body = await readBody(request)

    if (
      typeof body !== 'object' ||
      body === null ||
      Array.isArray(body)
    ) {
      throw new RyuError('Invalid request.', 400)
    }

    const { message, turnstileToken } =
      body as Record<string, unknown>

    if (
      typeof message !== 'string' ||
      !message.trim() ||
      message.length > MAX_MESSAGE_LENGTH
    ) {
      throw new RyuError('Invalid message.', 400)
    }

    if (
      typeof turnstileToken !== 'string' ||
      !turnstileToken ||
      turnstileToken.length > 2048
    ) {
      throw new RyuError(
        'Security verification is required.',
        403
      )
    }

    const visitor = getVisitorIdentifier(request)
    const rateLimits = getLimiters()

    // Limit requests by visitor.

    await checkRateLimit(
      rateLimits.visitor,
      visitor,
      'Too many messages. Please wait a moment.'
    )

    // Reject unverified visitors.

    const verified = await verifyTurnstile(
      turnstileToken,
      hostname
    )

    if (!verified) {
      throw new RyuError(
        'Security verification failed. Please try again.',
        403
      )
    }

    // Custom answers take priority over AI generation.

    const customAnswer = findCustomAnswer(message.trim())

    if (customAnswer) {
      return json({
        reply: customAnswer,
        source: 'faq'
      })
    }

    // Limit total AI calls across all visitors.

    await checkRateLimit(
      rateLimits.aiBudget,
      'global',
      'Ryu has reached its daily AI usage limit.'
    )

    const reply = await generateAIResponse(message.trim())

    return json({
      reply,
      source: 'ai'
    })
  } catch (error) {
    if (error instanceof RyuError) {
      return json(
        { error: error.message },
        error.status,
        error.retryAfter
      )
    }

    // Do not log visitor messages, tokens, or credentials.

    console.error('Ryu backend request failed.')

    return json(
      {
        error: 'Ryu is temporarily unavailable.'
      },
      503
    )
  }
}