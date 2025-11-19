import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { PlusIcon } from '@heroicons/react/24/outline'

export default async function ProposalsPage() {
  const session = await getServerSession(authOptions)

  const proposals = await prisma.proposal.findMany({
    where: { userId: session!.user.id },
    orderBy: { createdAt: 'desc' },
    include: { client: true },
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'accepted': return 'bg-green-100 text-green-700'
      case 'sent': return 'bg-blue-100 text-blue-700'
      case 'viewed': return 'bg-purple-100 text-purple-700'
      case 'rejected': return 'bg-red-100 text-red-700'
      default: return 'bg-gray-100 text-gray-700'
    }
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="page-header">Proposals</h1>
          <p className="mt-2 text-sm text-gray-600">
            Create and manage AI-powered proposals
          </p>
        </div>
        <Link href="/proposals/new" className="btn btn-primary">
          <PlusIcon className="h-5 w-5 mr-2" />
          New Proposal
        </Link>
      </div>

      {proposals.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-500 mb-4">No proposals yet</p>
          <Link href="/proposals/new" className="btn btn-primary">
            Create your first proposal
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {proposals.map((proposal) => (
            <Link
              key={proposal.id}
              href={`/proposals/${proposal.id}`}
              className="card hover:shadow-lg transition-shadow"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {proposal.projectTitle}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {proposal.client.companyName} • {proposal.proposalNumber}
                  </p>
                  <p className="text-sm text-gray-400 mt-1">
                    {proposal.projectType}
                  </p>
                </div>
                <div className="text-right">
                  <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(proposal.status)}`}>
                    {proposal.status}
                  </span>
                  <p className="text-lg font-semibold text-gray-900 mt-2">
                    {proposal.currency} {proposal.totalAmount.toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-500">
                    {new Date(proposal.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
