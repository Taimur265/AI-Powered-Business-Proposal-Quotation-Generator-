import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import ProposalActions from '@/components/proposals/ProposalActions'

export default async function ProposalPage({
  params,
}: {
  params: { id: string }
}) {
  const session = await getServerSession(authOptions)

  const proposal = await prisma.proposal.findUnique({
    where: { id: params.id, userId: session!.user.id },
    include: { client: true },
  })

  if (!proposal) {
    notFound()
  }

  const sections = proposal.sections as any

  return (
    <div>
      <div className="flex justify-between items-start mb-8">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="page-header">{proposal.projectTitle}</h1>
            <span className={`px-2 py-1 text-xs rounded-full ${
              proposal.status === 'accepted' ? 'bg-green-100 text-green-700' :
              proposal.status === 'sent' ? 'bg-blue-100 text-blue-700' :
              proposal.status === 'rejected' ? 'bg-red-100 text-red-700' :
              'bg-gray-100 text-gray-700'
            }`}>
              {proposal.status}
            </span>
          </div>
          <p className="mt-2 text-sm text-gray-600">
            {proposal.proposalNumber} • {proposal.client.companyName}
          </p>
        </div>
        <ProposalActions proposalId={proposal.id} status={proposal.status} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Executive Summary */}
          {sections.executiveSummary && (
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Executive Summary</h2>
              <div className="prose prose-sm max-w-none text-gray-600">
                {sections.executiveSummary}
              </div>
            </div>
          )}

          {/* Problem Statement */}
          {sections.problemStatement && (
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Problem Statement</h2>
              <div className="prose prose-sm max-w-none text-gray-600">
                {sections.problemStatement}
              </div>
            </div>
          )}

          {/* Proposed Solution */}
          {sections.proposedSolution && (
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Proposed Solution</h2>
              <div className="prose prose-sm max-w-none text-gray-600">
                {sections.proposedSolution}
              </div>
            </div>
          )}

          {/* Scope of Work */}
          {sections.scopeOfWork && (
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Scope of Work</h2>
              <div className="prose prose-sm max-w-none text-gray-600 whitespace-pre-wrap">
                {sections.scopeOfWork}
              </div>
            </div>
          )}

          {/* Deliverables */}
          {sections.deliverables && (
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Deliverables</h2>
              <ul className="list-disc list-inside space-y-1 text-gray-600">
                {sections.deliverables.map((item: string, index: number) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Timeline */}
          {sections.timeline && (
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Timeline</h2>
              <p className="text-sm text-gray-500 mb-4">
                Total Duration: {sections.timeline.totalDuration}
              </p>
              <div className="space-y-4">
                {sections.timeline.phases?.map((phase: any, index: number) => (
                  <div key={index} className="border-l-2 border-primary-500 pl-4">
                    <h3 className="font-medium text-gray-900">{phase.name}</h3>
                    <p className="text-sm text-gray-500">{phase.duration}</p>
                    <ul className="mt-2 text-sm text-gray-600">
                      {phase.tasks?.map((task: string, taskIndex: number) => (
                        <li key={taskIndex}>• {task}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Next Steps */}
          {sections.nextSteps && (
            <div className="card bg-primary-50 border border-primary-200">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Next Steps</h2>
              <div className="prose prose-sm max-w-none text-gray-600">
                {sections.nextSteps}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Client Info */}
          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-3">Client</h3>
            <div className="text-sm text-gray-600 space-y-1">
              <p className="font-medium">{proposal.client.companyName}</p>
              <p>{proposal.client.contactPerson}</p>
              <p>{proposal.client.email}</p>
              {proposal.client.phone && <p>{proposal.client.phone}</p>}
            </div>
          </div>

          {/* Pricing */}
          {sections.pricing && (
            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-3">Pricing</h3>
              <div className="space-y-2">
                {sections.pricing.items?.map((item: any, index: number) => (
                  <div key={index} className="flex justify-between text-sm">
                    <span className="text-gray-600">{item.name}</span>
                    <span className="font-medium">{proposal.currency} {item.amount?.toLocaleString()}</span>
                  </div>
                ))}
                <div className="border-t pt-2 mt-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Subtotal</span>
                    <span>{proposal.currency} {sections.pricing.subtotal?.toLocaleString()}</span>
                  </div>
                  {sections.pricing.discount > 0 && (
                    <div className="flex justify-between text-sm text-green-600">
                      <span>Discount</span>
                      <span>-{proposal.currency} {sections.pricing.discount?.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-semibold text-lg mt-2">
                    <span>Total</span>
                    <span>{proposal.currency} {sections.pricing.total?.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Proposal Details */}
          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-3">Details</h3>
            <div className="text-sm text-gray-600 space-y-2">
              <div className="flex justify-between">
                <span>Created</span>
                <span>{new Date(proposal.createdAt).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Valid Until</span>
                <span>{proposal.validUntil ? new Date(proposal.validUntil).toLocaleDateString() : 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span>Project Type</span>
                <span>{proposal.projectType}</span>
              </div>
              <div className="flex justify-between">
                <span>Views</span>
                <span>{proposal.viewCount}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
