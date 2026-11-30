
import { readdirSync } from 'node:fs'
import { basename, extname, join } from 'node:path'

import Image from 'next/image'
import type { Metadata } from 'next'

import {
  Award,
  Code2,
  Trophy,
  GraduationCap,
  ExternalLink
} from 'lucide-react'

import { StarfieldBackground } from '@/components/site/StarfieldBackground'
import { AppLayoutPage } from '@/components/site/templates/AppLayoutPage'
import { PERSON_ID, SITE_NAME, SITE_URL } from '@/libs/constants/site'

// ------------------------------------------------------
// 1. CERTIFICATE CATEGORIES
// ------------------------------------------------------

type CertificateCategory = {
  id: string
  folder: string
  title: string
  description: string
}

const CATEGORIES: CertificateCategory[] = [
  {
    id: 'tech',
    folder: 'tech',
    title: 'Tech, Programming & Software',
    description:
      'Certifications in programming, software engineering, artificial intelligence, data science, and other technical fields.'
  },
  {
    id: 'extracurricular',
    folder: 'extracurricular',
    title: 'Extracurricular Activities & Achievements',
    description:
      'Certificates and achievements from leadership, volunteering, extracurricular events, competitions, and other activities.'
  }

  // FUTURE ACADEMIC SECTION:
  // When ready, create public/certificates/academic
  // and add the following category:
  //
  // ,{
  //   id: 'academic',
  //   folder: 'academic',
  //   title: 'Academic Certifications & Achievements',
  //   description:
  //     'Academic awards, distinctions, and educational achievements.'
  // }
]

// ------------------------------------------------------
// 2. OPTIONAL CERTIFICATE INFORMATION
// ------------------------------------------------------

type CertificateDetails = {
  title?: string
  issuer?: string
  issued?: string
  description?: string
  credentialUrl?: string
}

type Certificate = CertificateDetails & {
  id: string
  filename: string
  title: string
  url: string
}

// Certificate keys use "folder/filename.jpg".
// Add actual details after reviewing your certificates.
//
// Example format:
//
// 'tech/example.jpg': {
//   title: 'Exact certificate title',
//   issuer: 'Issuing organization',
//   issued: 'Month Year',
//   description: 'Short description'
// }
//
// These are only instructions, not real credentials.

const CERTIFICATE_DETAILS: Record<string, CertificateDetails> = {}

// ------------------------------------------------------
// 3. AUTOMATIC CERTIFICATE DISCOVERY
// ------------------------------------------------------

const IMAGE_EXTENSIONS = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.webp'
])

function getCertificates(
  category: CertificateCategory
): Certificate[] {
  const folder = join(
    process.cwd(),
    'public',
    'certificates',
    category.folder
  )

  let filenames: string[] = []

  try {
    filenames = readdirSync(folder, {
      withFileTypes: true
    })
      .filter((entry) => entry.isFile())
      .map((entry) => entry.name)
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return []
    }

    throw error
  }

  return filenames
    .filter((filename) =>
      IMAGE_EXTENSIONS.has(extname(filename).toLowerCase())
    )
    .sort((a, b) =>
      a.localeCompare(b, undefined, { numeric: true })
    )
    .map((filename, index) => {
      const metadataKey = `${category.folder}/${filename}`

      const details = CERTIFICATE_DETAILS[metadataKey] ?? {}

      const fallbackTitle = basename(
        filename,
        extname(filename)
      )
        .replace(/[_-]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()

      return {
        ...details,
        id: `${category.id}-certificate-${index + 1}`,
        filename,
        title: details.title || fallbackTitle,
        url: `/certificates/${encodeURIComponent(
          category.folder
        )}/${encodeURIComponent(filename)}`
      }
    })
}

// ------------------------------------------------------
// 4. PAGE METADATA
// ------------------------------------------------------

const pageUrl = `${SITE_URL.replace(/\/$/, '')}/certifications`

export const metadata: Metadata = {
  title: `Certifications | ${SITE_NAME}`,
  description:
    'Technical certifications, extracurricular achievements, and professional learning.',
  alternates: {
    canonical: pageUrl
  },
  openGraph: {
    title: `Certifications | ${SITE_NAME}`,
    description:
      'Explore technical certifications and extracurricular achievements.',
    url: pageUrl,
    siteName: SITE_NAME,
    type: 'website'
  }
}

// ------------------------------------------------------
// 5. CERTIFICATE CARD
// ------------------------------------------------------

function CertificateCard({
  certificate
}: {
  certificate: Certificate
}) {
  return (
    <article
      id={certificate.id}
      className='flex h-full scroll-mt-28 flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-purple-400 hover:shadow-xl dark:border-gray-700 dark:bg-gray-900 dark:hover:border-purple-500'
    >
      <a
        href={certificate.url}
        target='_blank'
        rel='noopener noreferrer'
        aria-label={`Open ${certificate.title}`}
        className='group block p-3 sm:p-4'
      >
        <div
          className='relative overflow-hidden rounded-xl border border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800'
          style={{ aspectRatio: '1.414 / 1' }}
        >
          <Image
            src={certificate.url}
            alt={`Certificate: ${certificate.title}`}
            fill
            sizes='(max-width: 1024px) 100vw, 50vw'
            className='object-contain transition-transform duration-300 group-hover:scale-[1.02]'
          />
        </div>
      </a>

      <div className='flex flex-1 flex-col px-5 pb-5 sm:px-6 sm:pb-6'>
        <h3 className='text-lg leading-snug font-bold text-gray-900 sm:text-xl dark:text-white'>
          {certificate.title}
        </h3>

        {certificate.issuer && (
          <p className='mt-2 text-sm font-medium text-purple-600 dark:text-purple-300'>
            {certificate.issuer}
          </p>
        )}

        {certificate.issued && (
          <p className='mt-1 text-xs text-gray-500 dark:text-gray-400'>
            Issued: {certificate.issued}
          </p>
        )}

        {certificate.description && (
          <p className='mt-3 text-sm leading-relaxed text-gray-600 dark:text-gray-300'>
            {certificate.description}
          </p>
        )}

        <div className='mt-auto flex flex-wrap gap-3 pt-5'>
          <a
            href={certificate.url}
            target='_blank'
            rel='noopener noreferrer'
            className='inline-flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-purple-700'
          >
            <ExternalLink size={16} aria-hidden='true' />
            View Full Certificate
          </a>

          {certificate.credentialUrl && (
            <a
              href={certificate.credentialUrl}
              target='_blank'
              rel='noopener noreferrer'
              className='inline-flex items-center gap-2 rounded-lg border border-purple-300 px-4 py-2.5 text-sm font-semibold text-purple-700 transition-colors hover:bg-purple-50 dark:border-purple-700 dark:text-purple-300 dark:hover:bg-purple-900/20'
            >
              Verify Credential
            </a>
          )}
        </div>
      </div>
    </article>
  )
}

// ------------------------------------------------------
// 6. CATEGORY SECTION
// ------------------------------------------------------

function CertificateSection({
  category,
  certificates,
  number
}: {
  category: CertificateCategory
  certificates: Certificate[]
  number: number
}) {
  const CategoryIcon =
    category.id === 'tech'
      ? Code2
      : category.id === 'extracurricular'
        ? Trophy
        : GraduationCap

  return (
    <section
      id={category.id}
      className='scroll-mt-28 pb-14'
      aria-labelledby={`${category.id}-heading`}
    >
      <div className='mb-7 border-b border-gray-200 pb-6 dark:border-gray-700'>
        <div className='flex items-start gap-4'>
          <div className='flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-purple-200 bg-purple-50 text-purple-600 dark:border-purple-900 dark:bg-purple-950 dark:text-purple-300'>
            <CategoryIcon size={24} aria-hidden='true' />
          </div>

          <div className='min-w-0 flex-1'>
            <p className='mb-1 text-xs font-semibold tracking-widest text-purple-600 uppercase dark:text-purple-300'>
              Category {String(number).padStart(2, '0')}
            </p>

            <h2
              id={`${category.id}-heading`}
              className='text-2xl font-bold tracking-tight text-gray-900 md:text-3xl dark:text-white'
            >
              {category.title}
            </h2>

            <p className='mt-3 max-w-3xl text-sm leading-7 text-gray-600 md:text-base dark:text-gray-300'>
              {category.description}
            </p>

            <p className='mt-3 text-xs font-semibold text-purple-600 dark:text-purple-300'>
              {certificates.length}{' '}
              {certificates.length === 1
                ? 'Certificate'
                : 'Certificates'}
            </p>
          </div>
        </div>
      </div>

      {certificates.length === 0 ? (
        <div className='rounded-2xl border border-dashed border-purple-200 bg-white/70 p-8 text-center dark:border-purple-900 dark:bg-gray-950/60'>
          <Award
            size={32}
            className='mx-auto text-purple-500'
            aria-hidden='true'
          />

          <p className='mt-3 text-sm text-gray-600 dark:text-gray-300'>
            No certificates in this category yet.
          </p>
        </div>
      ) : (
        <div className='grid grid-cols-1 items-stretch gap-7 lg:grid-cols-2'>
          {certificates.map((certificate) => (
            <CertificateCard
              key={certificate.filename}
              certificate={certificate}
            />
          ))}
        </div>
      )}
    </section>
  )
}

// ------------------------------------------------------
// 7. MAIN CERTIFICATIONS PAGE
// ------------------------------------------------------

export default function CertificationsPage() {
  const sections = CATEGORIES.map((category) => ({
    ...category,
    certificates: getCertificates(category)
  }))

  const allCertificates = sections.flatMap(
    (section) => section.certificates
  )

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${pageUrl}#webpage`,
    name: 'Certifications',
    url: pageUrl,
    author: {
      '@id': PERSON_ID
    },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: allCertificates.length,
      itemListElement: allCertificates.map((certificate, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: certificate.title,
        url: `${pageUrl}#${certificate.id}`
      }))
    }
  }

  return (
    <>
      <StarfieldBackground />

      <AppLayoutPage className='pt-6 md:pt-10'>
        <script
          type='application/ld+json'
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(
              /</g,
              '\\u003c'
            )
          }}
        />

        <header className='mb-12'>
          <p className='text-xs font-semibold tracking-[0.2em] text-purple-600 uppercase dark:text-purple-300'>
            LEARNING · SKILLS · ACHIEVEMENTS
          </p>

          <h1 className='from-primary-600 dark:from-primary-300 mt-3 bg-gradient-to-br via-purple-600 to-pink-500 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent md:text-6xl dark:via-purple-300 dark:to-pink-300'>
            Certifications
          </h1>

          <p className='mt-5 max-w-3xl text-base leading-8 text-gray-600 md:text-lg dark:text-gray-300'>
            My technical qualifications, extracurricular
            accomplishments, and continuous learning journey.
          </p>

          <p className='mt-4 text-sm text-gray-500 dark:text-gray-400'>
            {allCertificates.length}{' '}
            {allCertificates.length === 1
              ? 'Certificate'
              : 'Certificates'}{' '}
            across {sections.length} categories
          </p>

          {/* Quick section navigation */}
          <nav
            aria-label='Certification categories'
            className='mt-7 flex flex-wrap gap-3'
          >
            {sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className='rounded-full border border-purple-200 bg-white/80 px-4 py-2 text-sm font-medium text-purple-700 transition-colors hover:border-purple-400 hover:bg-purple-50 dark:border-purple-800 dark:bg-gray-900/70 dark:text-purple-300 dark:hover:bg-purple-950'
              >
                {section.id === 'tech'
                  ? 'Tech & Software'
                  : section.id === 'extracurricular'
                    ? 'Extracurricular'
                    : section.title}
              </a>
            ))}
          </nav>
        </header>

        {sections.map((section, index) => (
          <CertificateSection
            key={section.id}
            category={section}
            certificates={section.certificates}
            number={index + 1}
          />
        ))}
      </AppLayoutPage>
    </>
  )
}
