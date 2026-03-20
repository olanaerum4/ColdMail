import { getServerSession } from 'next-auth/next'
import { redirect, notFound } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import CampaignDetail from '@/components/CampaignDetail'

export default async function CampaignPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/login')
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
    notFound()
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

  // Convert Date objects to strings for the client component
  const serializedCampaign = {
    ...campaign,
    createdAt: campaign.createdAt.toISOString(),
    updatedAt: campaign.updatedAt.toISOString(),
    leads: campaign.leads.map((lead) => ({
      ...lead,
      createdAt: lead.createdAt.toISOString(),
      sentAt: lead.sentAt?.toISOString() || null,
      openedAt: lead.openedAt?.toISOString() || null,
      clickedAt: lead.clickedAt?.toISOString() || null,
      repliedAt: lead.repliedAt?.toISOString() || null,
      bouncedAt: lead.bouncedAt?.toISOString() || null,
      followUpSentAt: lead.followUpSentAt?.toISOString() || null,
    })),
  }

  return <CampaignDetail campaign={{ ...serializedCampaign, stats }} />
}