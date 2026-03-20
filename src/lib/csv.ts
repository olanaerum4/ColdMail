import Papa from 'papaparse'

export interface CsvLead {
  email: string
  firstName?: string
  lastName?: string
  company?: string
  title?: string
  website?: string
  [key: string]: string | undefined
}

export function parseCsv(csvContent: string): CsvLead[] {
  const result = Papa.parse<CsvLead>(csvContent, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header: string) => {
      // Normalize header names
      const normalized = header.toLowerCase().trim()
      
      // Map common variations
      if (normalized === 'e-mail' || normalized === 'email address' || normalized === 'mail') {
        return 'email'
      }
      if (normalized === 'firstname' || normalized === 'first name' || normalized === 'first_name') {
        return 'firstName'
      }
      if (normalized === 'lastname' || normalized === 'last name' || normalized === 'last_name') {
        return 'lastName'
      }
      if (normalized === 'org' || normalized === 'organization') {
        return 'company'
      }
      if (normalized === 'jobtitle' || normalized === 'job title' || normalized === 'job_title' || normalized === 'position') {
        return 'title'
      }
      if (normalized === 'url' || normalized === 'site') {
        return 'website'
      }
      
      return header
    },
  })

  return result.data.filter((lead) => lead.email && lead.email.includes('@'))
}

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export function generateCsvTemplate(): string {
  return 'email,firstName,lastName,company,title,website,customField1,customField2\n'
    + 'john@example.com,John,Doe,Acme Inc,CEO,https://acme.com,Value1,Value2\n'
    + 'jane@example.com,Jane,Smith,Tech Corp,Marketing Director,https://techcorp.com,Value3,Value4'
}