import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const campaigns = await prisma.campaign.findMany({
    where: { userId: session.user.id },
    include: {
      _count: {
        select: { leads: true },
      },
      leads: {
        select: {
          status: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  })

  // Calculate stats for each campaign
  const campaignsWithStats = campaigns.map((campaign: { _count: { leads: number }; leads: { status: string }[] }) => {
    const stats = {
      total: campaign._count.leads,
      sent: campaign.leads.filter((l: { status: string }) => l.status === 'sent' || l.status === 'opened' || l.status === 'clicked' || l.status === 'replied').length,
      opened: campaign.leads.filter((l: { status: string }) => l.status === 'opened' || l.status === 'clicked' || l.status === 'replied').length,
      clicked: campaign.leads.filter((l: { status: string }) => l.status === 'clicked' || l.status === 'replied').length,
      replied: campaign.leads.filter((l: { status: string }) => l.status === 'replied').length,
    }
    
    return {
      ...campaign,
      stats,
      leads: undefined,
      _count: undefined,
    }
  })

  return NextResponse.json(campaignsWithStats)
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions)
  
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const data = await request.json()
  
  const campaign = await prisma.campaign.create({
    data: {
      userId: session.user.id,
      name: data.name,
      subject: data.subject,
      body: data.body,
      fromName: data.fromName,
      fromEmail: data.fromEmail,
      trackOpens: data.trackOpens ?? true,
      trackClicks: data.trackClicks ?? true,
      followUpEnabled: data.followUpEnabled ?? false,
      followUpDelay: data.followUpDelay ?? 3,
      followUpSubject: data.followUpSubject,
      followUpBody: data.followUpBody,
    },
  })

  return NextResponse.json(campaign)
}