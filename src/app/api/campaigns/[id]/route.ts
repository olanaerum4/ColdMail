import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(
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
      leads: {
        orderBy: { createdAt: 'desc' },
      },
      _count: {
        select: { leads: true },
      },
    },
  })

  if (!campaign) {
    return NextResponse.json({ error: 'Campaign not found' }, { status: 404 })
  }

  const stats = {
    total: campaign._count.leads,
    pending: campaign.leads.filter((l: { status: string }) => l.status === 'pending').length,
    sent: campaign.leads.filter((l: { status: string }) => l.status === 'sent').length,
    opened: campaign.leads.filter((l: { status: string }) => l.status === 'opened').length,
    clicked: campaign.leads.filter((l: { status: string }) => l.status === 'clicked').length,
    replied: campaign.leads.filter((l: { status: string }) => l.status === 'replied').length,
    bounced: campaign.leads.filter((l: { status: string }) => l.status === 'bounced').length,
  }

  return NextResponse.json({ ...campaign, stats })
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions)
  
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const data = await request.json()
  
  const campaign = await prisma.campaign.updateMany({
    where: { 
      id: params.id,
      userId: session.user.id,
    },
    data: {
      ...(data.name && { name: data.name }),
      ...(data.subject && { subject: data.subject }),
      ...(data.body && { body: data.body }),
      ...(data.fromName && { fromName: data.fromName }),
      ...(data.fromEmail && { fromEmail: data.fromEmail }),
      ...(data.status && { status: data.status }),
      ...(typeof data.trackOpens === 'boolean' && { trackOpens: data.trackOpens }),
      ...(typeof data.trackClicks === 'boolean' && { trackClicks: data.trackClicks }),
      ...(typeof data.followUpEnabled === 'boolean' && { followUpEnabled: data.followUpEnabled }),
      ...(data.followUpDelay && { followUpDelay: data.followUpDelay }),
      ...(data.followUpSubject && { followUpSubject: data.followUpSubject }),
      ...(data.followUpBody && { followUpBody: data.followUpBody }),
    },
  })

  if (campaign.count === 0) {
    return NextResponse.json({ error: 'Campaign not found' }, { status: 404 })
  }

  return NextResponse.json({ success: true })
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions)
  
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  await prisma.campaign.deleteMany({
    where: { 
      id: params.id,
      userId: session.user.id,
    },
  })

  return NextResponse.json({ success: true })
}