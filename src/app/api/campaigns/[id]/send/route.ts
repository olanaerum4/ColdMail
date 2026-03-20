import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { processCampaignEmail } from '@/lib/email'

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions)
  
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const campaign = await prisma.campaign.findFirst({
    where: { 
      id: params.id,
      userId: session.user.id,
    },
    include: {
      user: {
        include: {
          smtpSettings: true,
        },
      },
      leads: {
        where: {
          status: 'pending',
        },
      },
    },
  })

  if (!campaign) {
    return NextResponse.json({ error: 'Campaign not found' }, { status: 404 })
  }

  if (!campaign.user.smtpSettings) {
    return NextResponse.json({ error: 'SMTP settings not configured' }, { status: 400 })
  }

  // Update campaign status
  await prisma.campaign.update({
    where: { id: params.id },
    data: { status: 'active' },
  })

  // Send emails (in production, you'd queue these)
  const results = []
  for (const lead of campaign.leads) {
    try {
      await processCampaignEmail(lead.id, campaign.id, false)
      results.push({ leadId: lead.id, status: 'sent' })
    } catch (error) {
      console.error(`Failed to send to ${lead.email}:`, error)
      results.push({ leadId: lead.id, status: 'failed', error: String(error) })
      
      await prisma.lead.update({
        where: { id: lead.id },
        data: { status: 'bounced' },
      })
      
      await prisma.emailLog.create({
        data: {
          campaignId: campaign.id,
          leadId: lead.id,
          event: 'failed',
          metadata: JSON.stringify({ error: String(error) }),
        },
      })
    }
  }

  return NextResponse.json({ 
    success: true, 
    sent: results.filter((r) => r.status === 'sent').length,
    failed: results.filter((r) => r.status === 'failed').length,
    results,
  })
}