import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { parseCsv } from '@/lib/csv'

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
  })

  if (!campaign) {
    return NextResponse.json({ error: 'Campaign not found' }, { status: 404 })
  }

  const formData = await request.formData()
  const file = formData.get('file') as File

  if (!file) {
    return NextResponse.json({ error: 'No file provided' }, { status: 400 })
  }

  const csvContent = await file.text()
  const leads = parseCsv(csvContent)

  if (leads.length === 0) {
    return NextResponse.json({ error: 'No valid leads found in CSV' }, { status: 400 })
  }

  // Create leads
  const createdLeads = await prisma.$transaction(
    leads.map((lead) =>
      prisma.lead.create({
        data: {
          campaignId: params.id,
          email: lead.email,
          firstName: lead.firstName,
          lastName: lead.lastName,
          company: lead.company,
          title: lead.title,
          website: lead.website,
          customFields: JSON.stringify(
            Object.entries(lead)
              .filter(([key]) => !['email', 'firstName', 'lastName', 'company', 'title', 'website'].includes(key))
              .reduce((acc, [key, value]) => ({ ...acc, [key]: value }), {})
          ),
        },
      })
    )
  )

  return NextResponse.json({ 
    success: true, 
    count: createdLeads.length,
    leads: createdLeads,
  })
}