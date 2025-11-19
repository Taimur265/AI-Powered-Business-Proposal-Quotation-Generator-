import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { PlusIcon, DocumentDuplicateIcon } from '@heroicons/react/24/outline'

export default async function ContractsPage() {
  const session = await getServerSession(authOptions)

  const contracts = await prisma.contract.findMany({
    where: { userId: session!.user.id },
    orderBy: { createdAt: 'desc' },
    include: { client: true },
  })

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="page-header">Contracts</h1>
          <p className="mt-2 text-sm text-gray-600">
            Generate legal contracts from proposals
          </p>
        </div>
        <Link href="/contracts/new" className="btn btn-primary">
          <PlusIcon className="h-5 w-5 mr-2" />
          New Contract
        </Link>
      </div>

      {contracts.length === 0 ? (
        <div className="card text-center py-12">
          <DocumentDuplicateIcon className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 mb-4">No contracts yet</p>
          <p className="text-sm text-gray-400 mb-4">
            Create contracts from accepted proposals
          </p>
          <Link href="/proposals" className="btn btn-primary">
            View Proposals
          </Link>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Contract
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Client
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Date
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {contracts.map((contract) => (
                <tr key={contract.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Link href={`/contracts/${contract.id}`} className="text-primary-600 hover:underline">
                      {contract.contractNumber}
                    </Link>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {contract.client.companyName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {contract.contractType}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      contract.status === 'signed' ? 'bg-green-100 text-green-700' :
                      contract.status === 'sent' ? 'bg-blue-100 text-blue-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {contract.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(contract.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
