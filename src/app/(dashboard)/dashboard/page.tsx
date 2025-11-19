import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import {
  DocumentTextIcon,
  CalculatorIcon,
  CurrencyDollarIcon,
  UserGroupIcon,
  ArrowTrendingUpIcon,
  ClockIcon,
} from '@heroicons/react/24/outline'

async function getDashboardStats(userId: string) {
  const [
    proposalCount,
    quoteCount,
    invoiceCount,
    clientCount,
    recentProposals,
    pendingInvoices,
  ] = await Promise.all([
    prisma.proposal.count({ where: { userId } }),
    prisma.quote.count({ where: { userId } }),
    prisma.invoice.count({ where: { userId } }),
    prisma.client.count({ where: { userId } }),
    prisma.proposal.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: { client: true },
    }),
    prisma.invoice.findMany({
      where: { userId, status: { in: ['sent', 'viewed', 'overdue'] } },
      orderBy: { dueDate: 'asc' },
      take: 5,
      include: { client: true },
    }),
  ])

  // Calculate revenue
  const paidInvoices = await prisma.invoice.aggregate({
    where: { userId, status: 'paid' },
    _sum: { total: true },
  })

  return {
    proposalCount,
    quoteCount,
    invoiceCount,
    clientCount,
    revenue: paidInvoices._sum.total || 0,
    recentProposals,
    pendingInvoices,
  }
}

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  const stats = await getDashboardStats(session!.user.id)

  const statCards = [
    { name: 'Total Proposals', value: stats.proposalCount, icon: DocumentTextIcon, href: '/proposals', color: 'bg-blue-500' },
    { name: 'Total Quotes', value: stats.quoteCount, icon: CalculatorIcon, href: '/quotes', color: 'bg-green-500' },
    { name: 'Total Invoices', value: stats.invoiceCount, icon: CurrencyDollarIcon, href: '/invoices', color: 'bg-yellow-500' },
    { name: 'Total Clients', value: stats.clientCount, icon: UserGroupIcon, href: '/clients', color: 'bg-purple-500' },
  ]

  return (
    <div>
      <div className="mb-8">
        <h1 className="page-header">Dashboard</h1>
        <p className="mt-2 text-sm text-gray-600">
          Welcome back! Here&apos;s an overview of your business.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        {statCards.map((stat) => (
          <Link
            key={stat.name}
            href={stat.href}
            className="card hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center">
              <div className={`${stat.color} rounded-md p-3`}>
                <stat.icon className="h-6 w-6 text-white" aria-hidden="true" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">{stat.name}</p>
                <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Revenue Card */}
      <div className="card mb-8">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500">Total Revenue</p>
            <p className="text-3xl font-bold text-gray-900">
              PKR {stats.revenue.toLocaleString()}
            </p>
          </div>
          <div className="bg-green-100 rounded-full p-3">
            <ArrowTrendingUpIcon className="h-8 w-8 text-green-600" />
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <Link
          href="/proposals/new"
          className="card hover:shadow-lg transition-shadow border-2 border-dashed border-primary-300 text-center"
        >
          <DocumentTextIcon className="h-12 w-12 text-primary-500 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-gray-900">New Proposal</h3>
          <p className="text-sm text-gray-500">Create AI-powered proposal</p>
        </Link>
        <Link
          href="/quotes/new"
          className="card hover:shadow-lg transition-shadow border-2 border-dashed border-green-300 text-center"
        >
          <CalculatorIcon className="h-12 w-12 text-green-500 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-gray-900">New Quote</h3>
          <p className="text-sm text-gray-500">Generate quick quotation</p>
        </Link>
        <Link
          href="/invoices/new"
          className="card hover:shadow-lg transition-shadow border-2 border-dashed border-yellow-300 text-center"
        >
          <CurrencyDollarIcon className="h-12 w-12 text-yellow-500 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-gray-900">New Invoice</h3>
          <p className="text-sm text-gray-500">Bill your clients</p>
        </Link>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Proposals */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Proposals</h3>
          {stats.recentProposals.length === 0 ? (
            <p className="text-sm text-gray-500">No proposals yet</p>
          ) : (
            <div className="space-y-3">
              {stats.recentProposals.map((proposal) => (
                <Link
                  key={proposal.id}
                  href={`/proposals/${proposal.id}`}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {proposal.projectTitle}
                    </p>
                    <p className="text-xs text-gray-500">
                      {proposal.client.companyName}
                    </p>
                  </div>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    proposal.status === 'accepted' ? 'bg-green-100 text-green-700' :
                    proposal.status === 'sent' ? 'bg-blue-100 text-blue-700' :
                    proposal.status === 'rejected' ? 'bg-red-100 text-red-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {proposal.status}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Pending Invoices */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Pending Invoices</h3>
          {stats.pendingInvoices.length === 0 ? (
            <p className="text-sm text-gray-500">No pending invoices</p>
          ) : (
            <div className="space-y-3">
              {stats.pendingInvoices.map((invoice) => (
                <Link
                  key={invoice.id}
                  href={`/invoices/${invoice.id}`}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {invoice.invoiceNumber}
                    </p>
                    <p className="text-xs text-gray-500">
                      {invoice.client.companyName}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">
                      PKR {invoice.total.toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-500 flex items-center">
                      <ClockIcon className="h-3 w-3 mr-1" />
                      Due {new Date(invoice.dueDate).toLocaleDateString()}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
