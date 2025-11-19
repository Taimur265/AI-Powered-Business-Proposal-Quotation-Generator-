import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

async function generateQuoteNumber(userId: string): Promise<string> {
  const count = await prisma.quote.count({ where: { userId } })
  const year = new Date().getFullYear()
  return `QT-${year}-${String(count + 1).padStart(4, '0')}`
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const quotes = await prisma.quote.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
      include: { client: true },
    })

    return NextResponse.json(quotes)
  } catch (error) {
    console.error('Error fetching quotes:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const quoteNumber = await generateQuoteNumber(session.user.id)

    // Calculate valid until date
    const validUntil = new Date()
    validUntil.setDate(validUntil.getDate() + (body.validDays || 30))

    const quote = await prisma.quote.create({
      data: {
        quoteNumber,
        userId: session.user.id,
        clientId: body.clientId,
        projectDescription: body.projectDescription,
        lineItems: body.lineItems,
        subtotal: body.subtotal,
        discount: body.discountAmount,
        discountType: body.discountType,
        taxRate: body.taxRate,
        taxAmount: body.taxAmount,
        total: body.total,
        currency: body.currency,
        paymentTerms: body.paymentTerms,
        notes: body.notes,
        validUntil,
      },
      include: { client: true },
    })

    return NextResponse.json(quote)
  } catch (error) {
    console.error('Error creating quote:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
