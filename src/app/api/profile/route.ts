import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const profile = await prisma.businessProfile.findUnique({
      where: { userId: session.user.id }
    })

    return NextResponse.json(profile)
  } catch (error) {
    console.error('Error fetching profile:', error)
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

    const profile = await prisma.businessProfile.upsert({
      where: { userId: session.user.id },
      update: {
        businessName: body.businessName,
        email: body.email,
        phone: body.phone,
        website: body.website,
        address: body.address,
        city: body.city,
        country: body.country,
        taxId: body.taxId,
        pricingStructure: body.pricingStructure,
        defaultCurrency: body.defaultCurrency,
        bankName: body.bankName,
        bankAccount: body.bankAccount,
        iban: body.iban,
        easypaisa: body.easypaisa,
        jazzcash: body.jazzcash,
        paymentTerms: body.paymentTerms,
        termsConditions: body.termsConditions,
      },
      create: {
        userId: session.user.id,
        businessName: body.businessName,
        email: body.email,
        phone: body.phone,
        website: body.website,
        address: body.address,
        city: body.city,
        country: body.country,
        taxId: body.taxId,
        pricingStructure: body.pricingStructure,
        defaultCurrency: body.defaultCurrency,
        bankName: body.bankName,
        bankAccount: body.bankAccount,
        iban: body.iban,
        easypaisa: body.easypaisa,
        jazzcash: body.jazzcash,
        paymentTerms: body.paymentTerms,
        termsConditions: body.termsConditions,
      },
    })

    return NextResponse.json(profile)
  } catch (error) {
    console.error('Error saving profile:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
