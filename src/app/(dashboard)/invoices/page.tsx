import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { PlusIcon } from '@heroicons/react/24/outline'

export default async function InvoicesPage() {
  const session = await getServerSession(authOptions)

  const invoices = await prisma.invoice.findMany({
    where: { userId: session!.user.id },
    orderBy: { createdAt: 'desc' },
    include: { client: true },
  })

  // Calculate totals
  const totals = await prisma.invoice.groupBy({
    by: ['status'],
    where: { userId: session!.user.id },
    _sum: { total: true },
  })

  const totalPaid = totals.find(t => t.status === 'paid')?._sum.total || 0
  const totalPending = totals.filter(t => ['sent', 'viewed'].includes(t.status))
    .reduce((sum, t) => sum + (t._sum.total || 0), 0)
  const totalOverdue = totals.find(t => t.status === 'overdue')?._sum.total || 0

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-green-100 text-green-700'
      case 'sent': return 'bg-blue-100 text-blue-700'
      case 'viewed': return 'bg-purple-100 text-purple-700'
      case 'overdue': return 'bg-red-100 text-red-700'
      case 'partial': return 'bg-yellow-100 text-yellow-700'
      default: return 'bg-gray-100 text-gray-700'
    }
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="page-header">Invoices</h1>
          <p className="mt-2 text-sm text-gray-600">
            Create and track invoices
          </p>
        </div>
        <Link href="/invoices/new" className="btn btn-primary">
          <PlusIcon className="h-5 w-5 mr-2" />
          New Invoice
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="card">
          <p className="text-sm text-gray-500">Total Paid</p>
          <p className="text-2xl font-bold text-green-600">
            PKR {totalPaid.toLocaleString()}
          </p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-500">Pending</p>
          <p className="text-2xl font-bold text-blue-600">
            PKR {totalPending.toLocaleString()}
          </p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-500">Overdue</p>
          <p className="text-2xl font-bold text-red-600">
            PKR {totalOverdue.toLocaleString()}
          </p>
        </div>
      </div>

      {invoices.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-500 mb-4">No invoices yet</p>
          <Link href="/invoices/new" className="btn btn-primary">
            Create your first invoice
          </Link>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Invoice
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Client
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Due Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {invoices.map((invoice) => (
                <tr key={invoice.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Link href={`/invoices/${invoice.id}`} className="text-primary-600 hover:underline">
                      {invoice.invoiceNumber}
                    </Link>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {invoice.client.companyName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {invoice.currency} {invoice.total.toLocaleString()}
                    </div>
                    {invoice.paidAmount > 0 && invoice.paidAmount < invoice.total && (
                      <div className="text-xs text-gray-500">
                        Paid: {invoice.currency} {invoice.paidAmount.toLocaleString()}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(invoice.dueDate).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(invoice.status)}`}>
                      {invoice.status}
                    </span>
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
