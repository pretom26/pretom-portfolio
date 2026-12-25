'use client'

import { useEffect, useRef, useState } from 'react'

import Image from 'next/image'
import Link from 'next/link'
import ReactMarkdown from 'react-markdown'
import { Turnstile } from '@marsidev/react-turnstile'

import {
  ArrowUp,
  ArrowUpRight,
  Award,
  Brain,
  Check,
  ChevronLeft,
  ChevronRight,
  Code2,
  Copy,
  FileText,
  Loader2,
  Mail,
  MessageCircle,
  RotateCcw,
  ShieldCheck,
  X
} from 'lucide-react'

// Types

type Mode = 'ask' | 'contact'

type VerificationState =
  | 'checking'
  | 'verified'
  | 'error'

type PortfolioLink = {
  href: string
  label: string
}

type ChatMessage = {
  id: number
  role: 'user' | 'assistant'
  text: string
  links?: PortfolioLink[]
  error?: boolean
}

type ApiResponse = {
  reply?: string
  source?: 'faq' | 'ai'
  error?: string
}

// Configuration

const MAX_MESSAGE_LENGTH = 1000

const SITE_KEY =
  process.env.NEXT_PUBLIC_RYU_TURNSTILE_SITE_KEY ?? ''

const TURNSTILE_OPTIONS = {
  action: 'ryu_chat',
  theme: 'auto',
  size: 'compact',
  appearance: 'interaction-only'
} as const

const LINKEDIN_URL =
  'https://www.linkedin.com/in/pretom-areefin-pranto-a97651290/'

const PORTFOLIO_LINKS: PortfolioLink[] = [
  {
    href: '/research',
    label: 'Explore research'
  },
  {
    href: '/portfolio',
    label: 'Explore projects'
  },
  {
    href: '/certifications',
    label: 'View certifications'
  },
  {
    href: '/resume',
    label: 'View resume'
  },
  {
    href: '/about',
    label: 'About Pretom'
  },
  {
    href: '/contact',
    label: 'Contact Pretom'
  }
]

const TOPICS = [
  {
    id: 'research',
    label: 'Research',
    icon: Brain,
    href: '/research',
    question: 'What research has Pretom conducted?'
  },
  {
    id: 'projects',
    label: 'Projects',
    icon: Code2,
    href: '/portfolio',
    question: 'What projects has Pretom worked on?'
  },
  {
    id: 'certifications',
    label: 'Certifications',
    icon: Award,
    href: '/certifications',
    question: 'Does Pretom have certifications?'
  },
  {
    id: 'resume',
    label: 'Resume',
    icon: FileText,
    href: '/resume',
    question: 'Where can I find his resume?'
  }
]

// Only generate links from approved internal portfolio routes.

function getRelatedLinks(
  text: string,
  preferredHref?: string
): PortfolioLink[] {
  const normalized = text.toLowerCase()

  return PORTFOLIO_LINKS.filter((link) => {
    return (
      link.href === preferredHref ||
      normalized.includes(link.href) ||
      (
        link.href === '/contact' &&
        normalized.includes('contact page')
      )
    )
  })
}

// Light and dark dragon logos

function RyuLogo({
  className = ''
}: {
  className?: string
}) {
  return (
    <span
      aria-hidden='true'
      className={`relative block shrink-0 ${className}`}
    >
      <Image
        src='/ryu/ryu-light.png'
        alt=''
        width={96}
        height={96}
        className='h-full w-full object-contain dark:hidden'
      />

      <Image
        src='/ryu/ryu-dark.png'
        alt=''
        width={96}
        height={96}
        className='hidden h-full w-full object-contain dark:block'
      />
    </span>
  )
}

// Main component

export function RyuAssistant() {
  const [isOpen, setIsOpen] = useState(false)

  const [mode, setMode] =
    useState<Mode>('ask')

  const [draft, setDraft] = useState('')

  const [messages, setMessages] =
    useState<ChatMessage[]>([])

  const [isSending, setIsSending] =
    useState(false)

  const [verification, setVerification] =
    useState<VerificationState>('checking')

  const [challengeId, setChallengeId] =
    useState(0)

  const [copiedId, setCopiedId] =
    useState<number | null>(null)

  const [copyNotice, setCopyNotice] =
    useState('')

  const launcherRef =
    useRef<HTMLButtonElement>(null)

  const closeRef =
    useRef<HTMLButtonElement>(null)

  const scrollRef =
    useRef<HTMLDivElement>(null)

  const textareaRef =
    useRef<HTMLTextAreaElement>(null)

  const tokenRef =
    useRef<string | null>(null)

  const challengeRef = useRef(0)

  const messageIdRef = useRef(0)

  const requestRef =
    useRef<AbortController | null>(null)

  const canSend =
    verification === 'verified' &&
    !isSending &&
    Boolean(SITE_KEY)

  // Focus the panel when opened.

  useEffect(() => {
    if (isOpen) {
      closeRef.current?.focus()
    }
  }, [isOpen])

  // Keep conversations scrolled to the latest response.

  useEffect(() => {
    if (
      isOpen &&
      mode === 'ask' &&
      scrollRef.current
    ) {
      scrollRef.current.scrollTop =
        scrollRef.current.scrollHeight
    }
  }, [messages, isSending, isOpen, mode])

  // Automatically resize the message input.

  useEffect(() => {
    const textarea = textareaRef.current

    if (!textarea) return

    textarea.style.height = 'auto'

    textarea.style.height =
      `${Math.min(textarea.scrollHeight, 100)}px`
  }, [draft, isOpen, mode])

  // Cancel unfinished requests when unmounting.

  useEffect(() => {
    return () => {
      const controller = requestRef.current

      requestRef.current = null

      controller?.abort()
    }
  }, [])

  // Security verification

  function renewChallenge() {
    tokenRef.current = null

    setVerification('checking')

    challengeRef.current += 1

    setChallengeId(challengeRef.current)
  }

  // Panel controls

  function openRyu() {
    renewChallenge()

    setIsOpen(true)
  }

  function closeRyu() {
    renewChallenge()

    setIsOpen(false)

    launcherRef.current?.focus()
  }

  function changeMode(nextMode: Mode) {
    if (nextMode === mode) return

    renewChallenge()

    setMode(nextMode)
  }

  function resetConversation() {
    const controller = requestRef.current

    requestRef.current = null

    controller?.abort()

    setMessages([])
    setDraft('')
    setCopiedId(null)
    setCopyNotice('')
    setIsSending(false)
    setMode('ask')

    renewChallenge()
  }

  // Message management

  function appendMessage(
    role: ChatMessage['role'],
    text: string,
    links?: PortfolioLink[],
    error = false
  ) {
    messageIdRef.current += 1

    const message: ChatMessage = {
      id: messageIdRef.current,
      role,
      text,
      links,
      error
    }

    setMessages((previous) => [
      ...previous,
      message
    ])
  }

  async function copyResponse(message: ChatMessage) {
    try {
      await navigator.clipboard.writeText(message.text)

      setCopiedId(message.id)

      setCopyNotice('Response copied.')
    } catch {
      setCopyNotice(
        'Copy unavailable. You can select the text manually.'
      )
    }
  }

  // Secure API connection

  async function sendQuestion(
    value: string,
    preferredHref?: string
  ) {
    const message = value.trim()
    const token = tokenRef.current

    if (
      !message ||
      message.length > MAX_MESSAGE_LENGTH ||
      !token ||
      requestRef.current
    ) {
      return
    }

    const controller = new AbortController()

    requestRef.current = controller

    // Never reuse a Turnstile token.

    tokenRef.current = null

    setVerification('checking')
    setDraft('')
    setCopyNotice('')
    setIsSending(true)

    appendMessage('user', message)

    const timeout = window.setTimeout(() => {
      controller.abort()
    }, 35000)

    try {
      const response = await fetch('/api/ryu', {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json'
        },

        body: JSON.stringify({
          message,
          turnstileToken: token
        }),

        credentials: 'same-origin',
        cache: 'no-store',

        signal: controller.signal
      })

      const result = (await response
        .json()
        .catch(() => null)) as ApiResponse | null

      if (requestRef.current !== controller) {
        return
      }

      if (!response.ok) {
        const errorMessage =
          typeof result?.error === 'string'
            ? result.error.slice(0, 300)
            : 'I am temporarily unavailable. Please try again shortly.'

        appendMessage(
          'assistant',
          errorMessage,
          undefined,
          true
        )

        return
      }

      if (
        typeof result?.reply !== 'string' ||
        !result.reply.trim()
      ) {
        appendMessage(
          'assistant',
          'I could not generate a response. Please try again.',
          undefined,
          true
        )

        return
      }

      const reply = result.reply.trim()

      appendMessage(
        'assistant',
        reply,
        getRelatedLinks(reply, preferredHref)
      )
    } catch {
      if (requestRef.current === controller) {
        appendMessage(
          'assistant',
          'I could not connect at the moment. Please try again shortly.',
          undefined,
          true
        )
      }
    } finally {
      window.clearTimeout(timeout)

      if (requestRef.current === controller) {
        requestRef.current = null

        setIsSending(false)

        renewChallenge()
      }
    }
  }

  const iconButton =
    'flex h-9 w-9 shrink-0 items-center justify-center ' +
    'rounded-xl text-gray-500 transition-colors ' +
    'hover:bg-purple-100 hover:text-purple-700 ' +
    'focus-visible:outline-2 focus-visible:outline-purple-500 ' +
    'dark:text-purple-300 dark:hover:bg-white/10 ' +
    'dark:hover:text-purple-100'

  return (
    <div
      className='fixed right-4 z-[70] sm:right-6'
      style={{
        bottom: 'max(1rem, env(safe-area-inset-bottom))'
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && isOpen) {
          closeRyu()
        }
      }}
    >
      {isOpen && (
        <section
          id='ryu-assistant-panel'
          aria-labelledby='ryu-assistant-title'
          className='mb-4 flex w-[calc(100vw_-_2rem)] max-w-[420px] flex-col overflow-hidden rounded-[24px] border border-purple-200 bg-white shadow-2xl dark:border-[#49365e] dark:bg-[#120e1c]'
          style={{
            height: 'min(640px, calc(100dvh - 6.5rem))'
          }}
        >
          {/* Header */}

          <header className='flex shrink-0 items-center gap-3 border-b border-purple-100 bg-gradient-to-r from-white to-purple-50 px-4 py-3 dark:border-[#39284b] dark:from-[#1e152c] dark:to-[#181221]'>
            <div className='flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-purple-100 bg-purple-50 dark:border-[#49365e] dark:bg-[#30213f]'>
              <RyuLogo className='h-11 w-11' />
            </div>

            <div className='min-w-0 flex-1'>
              <h2
                id='ryu-assistant-title'
                className='text-lg font-bold tracking-tight text-gray-900 dark:text-[#f4efff]'
              >
                Ryu
              </h2>

              <p className='text-xs text-gray-500 dark:text-[#b8a7d0]'>
                Portfolio assistant
              </p>
            </div>

            <div className='flex items-center gap-0.5'>
              <button
                type='button'
                aria-label='Contact Pretom'
                aria-pressed={mode === 'contact'}
                title='Contact Pretom'
                onClick={() =>
                  changeMode(
                    mode === 'contact'
                      ? 'ask'
                      : 'contact'
                  )
                }
                className={iconButton}
              >
                <Mail size={18} aria-hidden='true' />
              </button>

              <button
                type='button'
                onClick={resetConversation}
                aria-label='Reset conversation'
                title='Reset conversation'
                className={iconButton}
              >
                <RotateCcw size={17} aria-hidden='true' />
              </button>

              <button
                ref={closeRef}
                type='button'
                onClick={closeRyu}
                aria-label='Close Ryu'
                title='Close Ryu'
                className={iconButton}
              >
                <X size={20} aria-hidden='true' />
              </button>
            </div>
          </header>

          {/* Main content */}

          <div
            ref={scrollRef}
            className='min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5'
          >
            {mode === 'ask' ? (
              <div className='space-y-5'>

                {/* Welcome state */}

                {messages.length === 0 && (
                  <div className='space-y-5'>
                    <div className='space-y-3'>
                      <RyuLogo className='h-16 w-16' />

                      <h3 className='text-[24px] font-semibold leading-tight tracking-tight text-gray-950 dark:text-[#f4efff]'>
                        Good to meet you.
                      </h3>

                      <p className='text-sm leading-6 text-gray-600 dark:text-[#c8bdd7]'>
                        I&apos;m Ryu, your guide to Pretom&apos;s
                        research, projects, expertise, and
                        professional journey.
                      </p>

                      <p className='text-sm leading-6 text-gray-600 dark:text-[#c8bdd7]'>
                        What would you like to explore?
                      </p>
                    </div>

                    {/* Starter questions */}

                    <div className='grid grid-cols-2 gap-2.5'>
                      {TOPICS.map((topic) => {
                        const Icon = topic.icon

                        return (
                          <button
                            key={topic.id}
                            type='button'
                            disabled={!canSend}
                            onClick={() => {
                              void sendQuestion(
                                topic.question,
                                topic.href
                              )
                            }}
                            className='group flex items-center gap-2 rounded-xl border border-gray-200 bg-white p-3 text-left transition-colors hover:border-purple-400 hover:bg-purple-50 focus-visible:outline-2 focus-visible:outline-purple-500 disabled:cursor-not-allowed disabled:opacity-70 dark:border-[#423251] dark:bg-[#21192d] dark:hover:border-[#7950c3] dark:hover:bg-[#2d2040]'
                          >
                            <Icon
                              size={18}
                              className='shrink-0 text-purple-600 dark:text-[#bc94ef]'
                              aria-hidden='true'
                            />

                            <span className='min-w-0 flex-1 text-xs font-medium text-gray-700 dark:text-[#e5daef]'>
                              {topic.label}
                            </span>

                            <ChevronRight
                              size={13}
                              className='shrink-0 text-gray-400 dark:text-[#9b87b2]'
                              aria-hidden='true'
                            />
                          </button>
                        )
                      })}
                    </div>

                    <button
                      type='button'
                      onClick={() => changeMode('contact')}
                      className='mx-auto flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-purple-700 transition-colors hover:bg-purple-50 focus-visible:outline-2 focus-visible:outline-purple-500 dark:text-[#c4a6ef] dark:hover:bg-white/5'
                    >
                      <Mail size={15} aria-hidden='true' />

                      Contact Pretom directly

                      <ArrowUpRight
                        size={13}
                        aria-hidden='true'
                      />
                    </button>
                  </div>
                )}

                {/* Conversation */}

                <div
                  role='log'
                  aria-live='polite'
                  aria-relevant='additions text'
                  aria-label='Conversation with Ryu'
                  className='space-y-5'
                >
                  {messages.map((message) => {
                    if (message.role === 'user') {
                      return (
                        <div
                          key={message.id}
                          className='flex justify-end'
                        >
                          <div className='max-w-[88%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-purple-600 px-4 py-3 text-sm leading-6 text-white dark:bg-[#7042b3]'>
                            {message.text}
                          </div>
                        </div>
                      )
                    }

                    return (
                      <div
                        key={message.id}
                        className='space-y-2'
                      >
                        <div className='flex items-center gap-2'>
                          <div className='flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-purple-50 dark:bg-[#30213f]'>
                            <RyuLogo className='h-6 w-6' />
                          </div>

                          <span className='text-xs font-semibold text-gray-700 dark:text-[#e5daef]'>
                            Ryu
                          </span>
                        </div>

                        <div
                          className={`rounded-2xl rounded-tl-md border px-4 py-3 ${
                            message.error
                              ? 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200'
                              : 'border-purple-100 bg-purple-50/60 text-gray-700 dark:border-[#39284b] dark:bg-[#21192d] dark:text-[#e5daef]'
                          }`}
                        >
                          <RyuMarkdown content={message.text} />

                          {message.links &&
                            message.links.length > 0 && (
                              <div className='mt-3 flex flex-wrap gap-2'>
                                {message.links.map((link) => (
                                  <Link
                                    key={link.href}
                                    href={link.href}
                                    onClick={closeRyu}
                                    className='inline-flex items-center gap-1 rounded-lg border border-purple-200 bg-white/60 px-2.5 py-1.5 text-[11px] font-medium text-purple-700 hover:bg-purple-100 dark:border-[#57416d] dark:bg-[#30213f] dark:text-[#d8b4fe] dark:hover:bg-[#3b2b50]'
                                  >
                                    {link.label}

                                    <ArrowUpRight
                                      size={12}
                                      aria-hidden='true'
                                    />
                                  </Link>
                                ))}
                              </div>
                            )}
                        </div>

                        {!message.error && (
                          <button
                            type='button'
                            aria-label='Copy response'
                            title='Copy response'
                            onClick={() => {
                              void copyResponse(message)
                            }}
                            className='ml-1 inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[11px] text-gray-500 hover:text-purple-700 dark:text-[#b8a7d0] dark:hover:text-purple-200'
                          >
                            {copiedId === message.id ? (
                              <>
                                <Check
                                  size={13}
                                  className='text-green-600 dark:text-green-400'
                                  aria-hidden='true'
                                />

                                Copied
                              </>
                            ) : (
                              <>
                                <Copy
                                  size={13}
                                  aria-hidden='true'
                                />

                                Copy
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    )
                  })}

                  {/* Loading indicator */}

                  {isSending && (
                    <div
                      role='status'
                      className='flex items-center gap-3 rounded-2xl border border-purple-100 bg-purple-50/60 p-3 dark:border-[#39284b] dark:bg-[#21192d]'
                    >
                      <RyuLogo className='h-8 w-8' />

                      <div className='flex items-center gap-2 text-xs text-gray-600 dark:text-[#c8bdd7]'>
                        <Loader2
                          size={15}
                          className='motion-safe:animate-spin text-purple-600 dark:text-[#bc94ef]'
                          aria-hidden='true'
                        />

                        Ryu is thinking...
                      </div>
                    </div>
                  )}
                </div>

                <span
                  aria-live='polite'
                  className='sr-only'
                >
                  {copyNotice}
                </span>
              </div>
            ) : (
              /* Contact interface */

              <div className='space-y-5'>
                <button
                  type='button'
                  onClick={() => changeMode('ask')}
                  className='inline-flex items-center gap-1.5 rounded-lg py-1 text-xs font-medium text-purple-700 hover:underline dark:text-[#c4a6ef]'
                >
                  <ChevronLeft
                    size={16}
                    aria-hidden='true'
                  />

                  Back to chat
                </button>

                <div className='space-y-2'>
                  <h3 className='text-xl font-semibold tracking-tight text-gray-950 dark:text-[#f4efff]'>
                    Let&apos;s connect.
                  </h3>

                  <p className='text-sm leading-6 text-gray-600 dark:text-[#c8bdd7]'>
                    Interested in collaborating, discussing
                    research, or getting in touch with Pretom?
                  </p>
                </div>

                <Link
                  href='/contact'
                  onClick={closeRyu}
                  className='flex items-center gap-3 rounded-2xl border border-gray-200 p-4 transition-colors hover:border-purple-400 hover:bg-purple-50 dark:border-[#423251] dark:bg-[#21192d] dark:hover:border-[#7950c3]'
                >
                  <div className='flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-50 dark:bg-[#30213f]'>
                    <Mail
                      size={20}
                      className='text-purple-600 dark:text-[#bc94ef]'
                      aria-hidden='true'
                    />
                  </div>

                  <div className='min-w-0 flex-1'>
                    <p className='text-sm font-semibold text-gray-900 dark:text-[#f4efff]'>
                      Contact Pretom
                    </p>

                    <p className='mt-1 text-xs text-gray-500 dark:text-[#b8a7d0]'>
                      Email and available social channels
                    </p>
                  </div>

                  <ArrowUpRight
                    size={17}
                    className='text-gray-400 dark:text-[#bc94ef]'
                    aria-hidden='true'
                  />
                </Link>

                <a
                  href={LINKEDIN_URL}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='flex items-center gap-3 rounded-2xl border border-gray-200 p-4 transition-colors hover:border-purple-400 hover:bg-purple-50 dark:border-[#423251] dark:bg-[#21192d] dark:hover:border-[#7950c3]'
                >
                  <div className='flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-50 dark:bg-[#30213f]'>
                    <MessageCircle
                      size={20}
                      className='text-purple-600 dark:text-[#bc94ef]'
                      aria-hidden='true'
                    />
                  </div>

                  <div className='min-w-0 flex-1'>
                    <p className='text-sm font-semibold text-gray-900 dark:text-[#f4efff]'>
                      LinkedIn
                    </p>

                    <p className='mt-1 text-xs text-gray-500 dark:text-[#b8a7d0]'>
                      Connect professionally
                    </p>
                  </div>

                  <ArrowUpRight
                    size={17}
                    className='text-gray-400 dark:text-[#bc94ef]'
                    aria-hidden='true'
                  />
                </a>
              </div>
            )}
          </div>

          {/* Message composer */}

          {mode === 'ask' && (
            <div className='shrink-0 space-y-2 border-t border-purple-100 bg-white px-3 pb-3 pt-3 dark:border-[#39284b] dark:bg-[#151020]'>

              {/* Turnstile */}

              {SITE_KEY && (
                <div className='flex justify-center'>
                  <Turnstile
                    key={challengeId}
                    siteKey={SITE_KEY}
                    options={TURNSTILE_OPTIONS}
                    onSuccess={(token) => {
                      if (
                        challengeRef.current === challengeId &&
                        !requestRef.current
                      ) {
                        tokenRef.current = token

                        setVerification('verified')
                      }
                    }}
                    onExpire={() => {
                      if (
                        challengeRef.current === challengeId
                      ) {
                        renewChallenge()
                      }
                    }}
                    onError={(errorCode) => {
                      if (
                        process.env.NODE_ENV === 'development'
                      ) {
                        console.warn(
                          'Ryu Turnstile error:',
                          errorCode
                        )
                      }

                      if (
                        challengeRef.current === challengeId
                      ) {
                        tokenRef.current = null

                        setVerification('error')
                      }
                    }}
                  />
                </div>
              )}

              {/* Verification status */}

              <div
                role='status'
                className='flex min-h-[18px] items-center justify-center gap-1.5 text-[11px] text-gray-500 dark:text-[#b8a7d0]'
              >
                {!SITE_KEY ? (
                  <span className='text-amber-700 dark:text-amber-400'>
                    Security verification unavailable.
                  </span>
                ) : isSending ? (
                  <span>Processing your request...</span>
                ) : verification === 'verified' ? (
                  <>
                    <ShieldCheck
                      size={13}
                      className='text-green-600 dark:text-green-400'
                      aria-hidden='true'
                    />

                    <span>Security verified</span>
                  </>
                ) : verification === 'error' ? (
                  <>
                    <span className='text-amber-700 dark:text-amber-400'>
                      Verification failed.
                    </span>

                    <button
                      type='button'
                      onClick={renewChallenge}
                      className='font-medium text-purple-700 underline dark:text-purple-300'
                    >
                      Retry
                    </button>
                  </>
                ) : (
                  <>
                    <Loader2
                      size={12}
                      className='motion-safe:animate-spin'
                      aria-hidden='true'
                    />

                    <span>Verifying connection...</span>
                  </>
                )}
              </div>

              {/* Input form */}

              <form
                onSubmit={(event) => {
                  event.preventDefault()

                  void sendQuestion(draft)
                }}
                className='flex items-end gap-2 rounded-2xl border border-purple-200 bg-purple-50/40 p-1.5 transition-colors focus-within:border-purple-500 dark:border-[#57416d] dark:bg-[#21192d] dark:focus-within:border-[#bc94ef]'
              >
                <textarea
                  ref={textareaRef}
                  value={draft}
                  onChange={(event) =>
                    setDraft(event.target.value)
                  }
                  onKeyDown={(event) => {
                    if (
                      event.key === 'Enter' &&
                      !event.shiftKey &&
                      !event.nativeEvent.isComposing
                    ) {
                      event.preventDefault()

                      void sendQuestion(draft)
                    }
                  }}
                  rows={1}
                  maxLength={MAX_MESSAGE_LENGTH}
                  aria-label='Ask Ryu a question'
                  placeholder='Ask Ryu a question...'
                  className='min-h-[44px] max-h-[100px] min-w-0 flex-1 resize-none overflow-y-auto bg-transparent px-3 py-3 text-base leading-5 text-gray-800 outline-none placeholder:text-gray-500 sm:text-sm dark:text-[#f4efff] dark:placeholder:text-[#b8a7d0]'
                />

                <button
                  type='submit'
                  disabled={!canSend || !draft.trim()}
                  aria-label='Send message'
                  className='flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-600 text-white transition-colors hover:bg-purple-700 focus-visible:outline-2 focus-visible:outline-purple-500 disabled:cursor-not-allowed disabled:bg-purple-300 dark:bg-[#7950c3] dark:hover:bg-[#9166d6] dark:disabled:bg-[#48345f]'
                >
                  {isSending ? (
                    <Loader2
                      size={18}
                      className='motion-safe:animate-spin'
                      aria-hidden='true'
                    />
                  ) : (
                    <ArrowUp
                      size={20}
                      aria-hidden='true'
                    />
                  )}
                </button>
              </form>

              {/* Minimal footer */}

              <p className='text-center text-[10px] leading-relaxed text-gray-500 dark:text-[#b8a7d0]'>
                AI-assisted · Avoid sharing sensitive information.
              </p>
            </div>
          )}

          {mode === 'contact' && (
            <footer className='shrink-0 border-t border-purple-100 p-3 text-center dark:border-[#39284b]'>
              <p className='text-[11px] text-gray-500 dark:text-[#b8a7d0]'>
                Connect through Pretom&apos;s official channels.
              </p>
            </footer>
          )}
        </section>
      )}

      {/* Floating launcher */}

      <div className='flex justify-end'>
        <button
          ref={launcherRef}
          type='button'
          onClick={() => {
            if (isOpen) {
              closeRyu()
            } else {
              openRyu()
            }
          }}
          aria-label={
            isOpen ? 'Close Ryu' : 'Open Ryu assistant'
          }
          aria-expanded={isOpen}
          aria-controls={
            isOpen ? 'ryu-assistant-panel' : undefined
          }
          className='group flex h-14 items-center gap-2 rounded-full border border-purple-300 bg-white pl-2 pr-5 shadow-lg shadow-purple-500/15 transition-colors hover:border-purple-500 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-purple-500 dark:border-[#57416d] dark:bg-[#1e152c] dark:hover:border-[#bc94ef]'
        >
          {isOpen ? (
            <span className='flex h-11 w-11 items-center justify-center'>
              <X
                size={22}
                className='text-purple-700 dark:text-[#d8b4fe]'
                aria-hidden='true'
              />
            </span>
          ) : (
            <RyuLogo className='h-11 w-11 motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-110' />
          )}

          <span className='text-sm font-semibold text-purple-800 dark:text-[#e5daef]'>
            {isOpen ? 'Close' : 'Ask Ryu'}
          </span>
        </button>
      </div>
    </div>
  )
}

function RyuMarkdown({ content }: { content: string }) {
  const formattedContent = content
    .replace(/\\\*/g, '*')
    .trim()

  return (
    <div className='min-w-0 break-words text-sm leading-6 [overflow-wrap:anywhere]'>
      <ReactMarkdown
        skipHtml
        allowedElements={[
          'p',
          'strong',
          'em',
          'ul',
          'ol',
          'li',
          'h1',
          'h2',
          'h3',
          'h4',
          'code',
          'pre',
          'blockquote',
          'hr',
          'br'
        ]}
        unwrapDisallowed
        components={{
          p: ({ children }) => (
            <p className='mb-2 last:mb-0'>
              {children}
            </p>
          ),
          strong: ({ children }) => (
            <strong className='font-semibold text-violet-700 dark:text-violet-300'>
              {children}
            </strong>
          ),
          ul: ({ children }) => (
            <ul className='my-2 list-disc space-y-1.5 pl-5 marker:text-violet-500'>
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className='my-2 list-decimal space-y-1.5 pl-5 marker:text-violet-500'>
              {children}
            </ol>
          ),
          li: ({ children }) => (
            <li className='pl-0.5'>
              {children}
            </li>
          ),
          h1: ({ children }) => (
            <h2 className='mb-2 mt-3 text-base font-bold'>
              {children}
            </h2>
          ),
          h2: ({ children }) => (
            <h3 className='mb-2 mt-3 text-sm font-bold'>
              {children}
            </h3>
          ),
          h3: ({ children }) => (
            <h4 className='mb-1 mt-2 font-semibold'>
              {children}
            </h4>
          ),
          code: ({ children }) => (
            <code className='rounded bg-violet-500/10 px-1 py-0.5 text-xs'>
              {children}
            </code>
          ),
          pre: ({ children }) => (
            <pre className='my-2 overflow-x-auto rounded-lg bg-black/10 p-3 dark:bg-white/5'>
              {children}
            </pre>
          ),
          blockquote: ({ children }) => (
            <blockquote className='my-2 border-l-2 border-violet-500 pl-3 italic opacity-90'>
              {children}
            </blockquote>
          ),
          hr: () => (
            <hr className='my-3 border-violet-500/20' />
          )
        }}
      >
        {formattedContent}
      </ReactMarkdown>
    </div>
  )
}
