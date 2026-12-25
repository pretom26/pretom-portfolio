export type CertificateCategory = {
  id: string
  folder: string
  title: string
  description: string
}

export const CATEGORIES: CertificateCategory[] = [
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

export type CertificateDetails = {
  title?: string
  issuer?: string
  issued?: string
  description?: string
  credentialUrl?: string
}

export type Certificate = CertificateDetails & {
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

export const CERTIFICATE_DETAILS: Record<string, CertificateDetails> = {}
