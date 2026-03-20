import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const tid = searchParams.get('tid')
  const url = searchParams.get('url')

  if (!tid || !url) {
    return NextResponse.json({ error: 'Missing parameters' }, { status: 400 })
  }

  // Update lead status
  const lead = await prisma.lead.findUnique({
    where: { trackingId: tid },
  })

  if (lead && (lead.status === 'sent' || lead.status === 'opened')) {
    await prisma.lead.update({
      where: { id: lead.id },
      data: { 
        status: 'clicked',
        clickedAt: new Date(),
      },
    })

    await prisma.emailLog.create({
      data: {
        campaignId: lead.campaignId,
        leadId: lead.id,
        event: 'clicked',
        metadata: JSON.stringify({ url: decodeURIComponent(url) }),
      },
    })
  }

  // Redirect to original URL
  return NextResponse.redirect(decodeURIComponent(url))
}