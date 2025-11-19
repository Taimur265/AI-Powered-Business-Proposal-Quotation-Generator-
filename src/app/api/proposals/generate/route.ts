import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

async function generateProposalNumber(userId: string): Promise<string> {
  const count = await prisma.proposal.count({ where: { userId } })
  const year = new Date().getFullYear()
  return `PR-${year}-${String(count + 1).padStart(4, '0')}`
}

async function generateProposalContent(
  client: any,
  projectData: any,
  profile: any
): Promise<any> {
  const systemPrompt = `You are a professional business proposal writer. Generate compelling, personalized proposal content that converts prospects into clients. Use industry-specific language and statistics when relevant. Be specific and avoid generic content.`

  const userPrompt = `Generate a professional business proposal with the following details:

CLIENT INFORMATION:
- Company: ${client.companyName}
- Contact: ${client.contactPerson}
- Industry: ${client.industry || 'General'}
- Company Size: ${client.companySize || 'Not specified'}
- Website: ${client.website || 'Not provided'}

PROJECT DETAILS:
- Type: ${projectData.projectType}
- Title: ${projectData.projectTitle}
- Description: ${projectData.projectDescription || 'Not provided'}
- Goals: ${projectData.projectGoals || 'Not specified'}
- Pain Points: ${projectData.painPoints || 'Not specified'}
- Timeline: ${projectData.timeline || 'To be determined'}
- Budget Range: ${projectData.budgetRange || 'To be discussed'}

PREFERENCES:
- Tone: ${projectData.tone}
- Length: ${projectData.length}
- Pricing Display: ${projectData.pricingDisplay}
- Currency: ${projectData.currency}
- Sections to include: ${projectData.sections.join(', ')}

SERVICE PROVIDER:
- Business: ${profile?.businessName || 'Professional Services'}

Generate the following sections in JSON format:
{
  "executiveSummary": "compelling overview connecting client pain points to solution (2-3 paragraphs)",
  "problemStatement": "articulate client challenges with specific details and impact",
  "proposedSolution": "detailed solution narrative with clear benefits",
  "scopeOfWork": "detailed phases with tasks and deliverables in markdown format",
  "deliverables": ["list of specific deliverables"],
  "timeline": {
    "phases": [
      {"name": "Phase Name", "duration": "X weeks", "tasks": ["task1", "task2"]}
    ],
    "totalDuration": "X weeks"
  },
  "pricing": {
    "type": "${projectData.pricingDisplay}",
    "items": [
      {"name": "Item name", "description": "description", "amount": 0}
    ],
    "subtotal": 0,
    "discount": 0,
    "total": 0
  },
  "aboutUs": "brief compelling company description",
  "termsConditions": "standard terms",
  "nextSteps": "clear call to action with specific next steps"
}

Make the content specific to ${client.industry || 'their'} industry. Include relevant statistics and benchmarks. The pricing should be realistic for ${projectData.currency} ${client.country || 'Pakistan'} market.`

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.7,
      max_tokens: 4000,
    })

    const content = completion.choices[0].message.content
    return JSON.parse(content || '{}')
  } catch (error) {
    console.error('OpenAI API error:', error)
    // Return default content if AI fails
    return generateDefaultContent(client, projectData)
  }
}

function generateDefaultContent(client: any, projectData: any): any {
  return {
    executiveSummary: `This proposal outlines our approach to delivering ${projectData.projectTitle} for ${client.companyName}. Our solution is designed to address your specific needs and deliver measurable results within your timeline.`,
    problemStatement: projectData.painPoints || `${client.companyName} requires professional ${projectData.projectType.toLowerCase()} services to achieve their business objectives.`,
    proposedSolution: `We propose a comprehensive ${projectData.projectType.toLowerCase()} solution tailored to ${client.companyName}'s specific requirements and goals.`,
    scopeOfWork: `## Phase 1: Discovery & Planning\n- Requirements gathering\n- Strategy development\n\n## Phase 2: Design & Development\n- Solution implementation\n- Quality assurance\n\n## Phase 3: Launch & Support\n- Deployment\n- Training & documentation`,
    deliverables: [
      'Project documentation',
      'Final deliverables',
      'Training session',
      'Post-launch support'
    ],
    timeline: {
      phases: [
        { name: 'Discovery', duration: '1 week', tasks: ['Requirements gathering', 'Planning'] },
        { name: 'Development', duration: '3 weeks', tasks: ['Implementation', 'Testing'] },
        { name: 'Launch', duration: '1 week', tasks: ['Deployment', 'Training'] }
      ],
      totalDuration: '5 weeks'
    },
    pricing: {
      type: projectData.pricingDisplay,
      items: [
        { name: 'Project Fee', description: `Complete ${projectData.projectType}`, amount: 100000 }
      ],
      subtotal: 100000,
      discount: 0,
      total: 100000
    },
    aboutUs: 'We are a professional services company dedicated to delivering high-quality solutions that help businesses achieve their goals.',
    termsConditions: '50% payment on project kickoff, 50% on completion. All prices exclude applicable taxes.',
    nextSteps: `To proceed with this proposal, please reply with your approval or contact us to discuss any modifications. We are excited about the opportunity to work with ${client.companyName}.`
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { clientId, ...projectData } = body

    // Get client information
    const client = await prisma.client.findUnique({
      where: { id: clientId, userId: session.user.id }
    })

    if (!client) {
      return NextResponse.json({ error: 'Client not found' }, { status: 404 })
    }

    // Get user's business profile
    const profile = await prisma.businessProfile.findUnique({
      where: { userId: session.user.id }
    })

    // Generate proposal content with AI
    const sections = await generateProposalContent(client, projectData, profile)

    // Calculate total amount from pricing
    const totalAmount = sections.pricing?.total || 0

    // Generate proposal number
    const proposalNumber = await generateProposalNumber(session.user.id)

    // Create proposal in database
    const proposal = await prisma.proposal.create({
      data: {
        proposalNumber,
        userId: session.user.id,
        clientId,
        projectType: projectData.projectType,
        projectTitle: projectData.projectTitle,
        projectDescription: projectData.projectDescription,
        projectGoals: projectData.projectGoals,
        timeline: projectData.timeline,
        budgetRange: projectData.budgetRange,
        painPoints: projectData.painPoints,
        tone: projectData.tone,
        length: projectData.length,
        pricingDisplay: projectData.pricingDisplay,
        sections,
        totalAmount,
        currency: projectData.currency,
        validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      },
      include: { client: true }
    })

    return NextResponse.json(proposal)
  } catch (error) {
    console.error('Error generating proposal:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
