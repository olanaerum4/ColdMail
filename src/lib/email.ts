import nodemailer from 'nodemailer'
import { prisma } from './prisma'

export interface SmtpConfig {
  host: string
  port: number
  secure: boolean
  username: string
  password: string
}

export function createTransporter(config: SmtpConfig) {
  return nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: {
      user: config.username,
      pass: config.password,
    },
  })
}

export async function verifySmtpConnection(config: SmtpConfig): Promise<boolean> {
  try {
    const transporter = createTransporter(config)
    await transporter.verify()
    return true
  } catch (error) {
    console.error('SMTP verification failed:', error)
    return false
  }
}

export function replaceVariables(template: string, variables: Record<string, string>): string {
  let result = template
  for (const [key, value] of Object.entries(variables)) {
    const regex = new RegExp(`{{\\s*${key}\\s*}}`, 'gi')
    result = result.replace(regex, value || '')
  }
  return result
}

export function addTrackingToEmail(
  htmlBody: string,
  trackingId: string,
  baseUrl: string,
  trackOpens: boolean,
  trackClicks: boolean
): string {
  let body = htmlBody

  // Add open tracking pixel
  if (trackOpens) {
    const trackingPixel = `<img src="${baseUrl}/api/track/open?tid=${trackingId}" width="1" height="1" alt="" style="display:none;" />`
    if (body.includes('</body>')) {
      body = body.replace('</body>', `${trackingPixel}</body>`)
    } else {
      body += trackingPixel
    }
  }

  // Add click tracking to links
  if (trackClicks) {
    const linkRegex = /<a\s+href=["']([^"']+)["'][^>]*>/gi
    body = body.replace(linkRegex, (match, url) => {
      // Don't track mailto: links or anchors
      if (url.startsWith('mailto:') || url.startsWith('#')) {
        return match
      }
      const encodedUrl = encodeURIComponent(url)
      const trackingUrl = `${baseUrl}/api/track/click?tid=${trackingId}&url=${encodedUrl}`
      return match.replace(url, trackingUrl)
    })
  }

  return body
}

export async function sendEmail({
  to,
  subject,
  html,
  fromName,
  fromEmail,
  smtpConfig,
}: {
  to: string
  subject: string
  html: string
  fromName: string
  fromEmail: string
  smtpConfig: SmtpConfig
}) {
  const transporter = createTransporter(smtpConfig)
  
  const result = await transporter.sendMail({
    from: `"${fromName}" <${fromEmail}>`,
    to,
    subject,
    html,
  })

  return result
}

export async function processCampaignEmail(
  leadId: string,
  campaignId: string,
  isFollowUp: boolean = false
) {
  const lead = await prisma.lead.findUnique({
    where: { id: leadId },
    include: { campaign: { include: { user: { include: { smtpSettings: true } } } } },
  })

  if (!lead || !lead.campaign.user.smtpSettings) {
    throw new Error('Lead or SMTP settings not found')
  }

  const campaign = lead.campaign
  const smtp = lead.campaign.user.smtpSettings

  // Prepare variables
  const customFields = lead.customFields ? JSON.parse(lead.customFields) : {}
  const variables: Record<string, string> = {
    firstName: lead.firstName || '',
    lastName: lead.lastName || '',
    name: `${lead.firstName || ''} ${lead.lastName || ''}`.trim(),
    email: lead.email,
    company: lead.company || '',
    title: lead.title || '',
    website: lead.website || '',
    ...customFields,
  }

  // Determine subject and body
  const subject = isFollowUp && campaign.followUpSubject
    ? replaceVariables(campaign.followUpSubject, variables)
    : replaceVariables(campaign.subject, variables)
  
  let body = isFollowUp && campaign.followUpBody
    ? replaceVariables(campaign.followUpBody, variables)
    : replaceVariables(campaign.body, variables)

  // Convert plain text to HTML if needed
  if (!body.includes('<')) {
    body = body.replace(/\n/g, '<br>')
  }

  // Add tracking
  const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000'
  const trackedBody = addTrackingToEmail(
    body,
    lead.trackingId,
    baseUrl,
    campaign.trackOpens,
    campaign.trackClicks
  )

  // Send email
  await sendEmail({
    to: lead.email,
    subject,
    html: trackedBody,
    fromName: campaign.fromName,
    fromEmail: campaign.fromEmail,
    smtpConfig: {
      host: smtp.host,
      port: smtp.port,
      secure: smtp.secure,
      username: smtp.username,
      password: smtp.password,
    },
  })

  // Update lead status
  const updateData: { status: string; sentAt?: Date; followUpSentAt?: Date } = {
    status: isFollowUp ? 'followed_up' : 'sent',
  }
  if (isFollowUp) {
    updateData.followUpSentAt = new Date()
  } else {
    updateData.sentAt = new Date()
  }

  await prisma.lead.update({
    where: { id: leadId },
    data: updateData,
  })

  // Log the event
  await prisma.emailLog.create({
    data: {
      campaignId,
      leadId,
      event: isFollowUp ? 'follow_up_sent' : 'sent',
    },
  })
}