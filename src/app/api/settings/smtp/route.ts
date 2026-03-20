import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { verifySmtpConnection } from '@/lib/email'

export async function GET() {
  const session = await getServerSession(authOptions)
  
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const settings = await prisma.smtpSetting.findUnique({
    where: { userId: session.user.id },
    select: {
      host: true,
      port: true,
      secure: true,
      username: true,
      fromName: true,
      fromEmail: true,
    },
  })

  return NextResponse.json(settings || null)
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions)
  
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const data = await request.json()

  // Verify SMTP connection
  const isValid = await verifySmtpConnection({
    host: data.host,
    port: data.port,
    secure: data.secure,
    username: data.username,
    password: data.password,
  })

  if (!isValid) {
    return NextResponse.json({ error: 'Could not connect to SMTP server' }, { status: 400 })
  }

  // Save settings
  const settings = await prisma.smtpSetting.upsert({
    where: { userId: session.user.id },
    update: {
      host: data.host,
      port: data.port,
      secure: data.secure,
      username: data.username,
      password: data.password,
      fromName: data.fromName,
      fromEmail: data.fromEmail,
    },
    create: {
      userId: session.user.id,
      host: data.host,
      port: data.port,
      secure: data.secure,
      username: data.username,
      password: data.password,
      fromName: data.fromName,
      fromEmail: data.fromEmail,
    },
  })

  return NextResponse.json({
    success: true,
    settings: {
      host: settings.host,
      port: settings.port,
      secure: settings.secure,
      username: settings.username,
      fromName: settings.fromName,
      fromEmail: settings.fromEmail,
    },
  })
}