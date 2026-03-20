import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const tid = searchParams.get('tid')

  if (!tid) {
    return NextResponse.json({ error: 'Missing tracking ID' }, { status: 400 })
  }

  // Update lead status
  const lead = await prisma.lead.findUnique({
    where: { trackingId: tid },
  })

  if (lead && lead.status === 'sent') {
    await prisma.lead.update({
      where: { id: lead.id },
      data: { 
        status: 'opened',
        openedAt: new Date(),
      },
    })

    await prisma.emailLog.create({
      data: {
        campaignId: lead.campaignId,
        leadId: lead.id,
        event: 'opened',
      },
    })
  }

  // Return 1x1 transparent GIF
  const pixel = Buffer.from(
    'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
    'base64'
  )

  return new NextResponse(pixel, {
    headers: {
      'Content-Type': 'image/gif',
      'Cache-Control': 'no-cache, no-store, must-revalidate',
    },
  })
}