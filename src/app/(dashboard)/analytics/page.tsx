import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export default async function AnalyticsPage() {
  const session = await getServerSession(authOptions)
  const userId = session!.user.id

  // Get proposal stats
  const proposals = await prisma.proposal.findMany({
    where: { userId },
    select: { status: true, totalAmount: true, projectType: true, createdAt: true },
  })

  const totalProposals = proposals.length
  const acceptedProposals = proposals.filter(p => p.status === 'accepted').length
  const winRate = totalProposals > 0 ? Math.round((acceptedProposals / totalProposals) * 100) : 0

  const totalProposalValue = proposals.reduce((sum, p) => sum + p.totalAmount, 0)
  const wonValue = proposals
    .filter(p => p.status === 'accepted')
    .reduce((sum, p) => sum + p.totalAmount, 0)

  // Win rate by project type
  const projectTypeStats: Record<string, { total: number; won: number }> = {}
  proposals.forEach(p => {
    if (!projectTypeStats[p.projectType]) {
      projectTypeStats[p.projectType] = { total: 0, won: 0 }
    }
    projectTypeStats[p.projectType].total++
    if (p.status === 'accepted') {
      projectTypeStats[p.projectType].won++
    }
  })

  // Invoice stats
  const invoices = await prisma.invoice.aggregate({
    where: { userId },
    _sum: { total: true, paidAmount: true },
    _count: true,
  })

  // Monthly revenue (last 6 months)
  const sixMonthsAgo = new Date()
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6)

  const monthlyInvoices = await prisma.invoice.findMany({
    where: {
      userId,
      status: 'paid',
      paidAt: { gte: sixMonthsAgo },
    },
    select: { total: true, paidAt: true },
  })

  const monthlyRevenue: Record<string, number> = {}
  monthlyInvoices.forEach(inv => {
    if (inv.paidAt) {
      const month = inv.paidAt.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
      monthlyRevenue[month] = (monthlyRevenue[month] || 0) + inv.total
    }
  })

  return (
    <div>
      <div className="mb-8">
        <h1 className="page-header">Analytics</h1>
        <p className="mt-2 text-sm text-gray-600">
          Track your proposal performance and revenue
        </p>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="card">
          <p className="text-sm text-gray-500">Win Rate</p>
          <p className="text-3xl font-bold text-primary-600">{winRate}%</p>
          <p className="text-xs text-gray-400 mt-1">
            {acceptedProposals} of {totalProposals} proposals
          </p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-500">Total Proposals Value</p>
          <p className="text-3xl font-bold text-gray-900">
            PKR {(totalProposalValue / 1000).toFixed(0)}K
          </p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-500">Won Value</p>
          <p className="text-3xl font-bold text-green-600">
            PKR {(wonValue / 1000).toFixed(0)}K
          </p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-500">Total Invoiced</p>
          <p className="text-3xl font-bold text-blue-600">
            PKR {((invoices._sum.total || 0) / 1000).toFixed(0)}K
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Win Rate by Project Type */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Win Rate by Project Type</h2>
          {Object.keys(projectTypeStats).length === 0 ? (
            <p className="text-gray-500 text-sm">No proposals yet</p>
          ) : (
            <div className="space-y-4">
              {Object.entries(projectTypeStats)
                .sort((a, b) => (b[1].won / b[1].total) - (a[1].won / a[1].total))
                .map(([type, stats]) => {
                  const rate = Math.round((stats.won / stats.total) * 100)
                  return (
                    <div key={type}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-700">{type}</span>
                        <span className="font-medium">{rate}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-primary-600 h-2 rounded-full"
                          style={{ width: `${rate}%` }}
                        />
                      </div>
                      <p className="text-xs text-gray-400 mt-1">
                        {stats.won} of {stats.total}
                      </p>
                    </div>
                  )
                })}
            </div>
          )}
        </div>

        {/* Monthly Revenue */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Monthly Revenue</h2>
          {Object.keys(monthlyRevenue).length === 0 ? (
            <p className="text-gray-500 text-sm">No paid invoices yet</p>
          ) : (
            <div className="space-y-3">
              {Object.entries(monthlyRevenue).map(([month, amount]) => (
                <div key={month} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">{month}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-green-500 h-2 rounded-full"
                        style={{
                          width: `${Math.min(100, (amount / Math.max(...Object.values(monthlyRevenue))) * 100)}%`
                        }}
                      />
                    </div>
                    <span className="text-sm font-medium w-24 text-right">
                      PKR {amount.toLocaleString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Insights */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">AI Insights</h2>
        <div className="space-y-4">
          {winRate > 0 && winRate < 30 && (
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <h3 className="font-medium text-yellow-800">Improve Win Rate</h3>
              <p className="text-sm text-yellow-700 mt-1">
                Your win rate is below average. Consider adding more case studies and testimonials to your proposals.
              </p>
            </div>
          )}
          {winRate >= 30 && winRate < 50 && (
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h3 className="font-medium text-blue-800">Good Progress</h3>
              <p className="text-sm text-blue-700 mt-1">
                Your win rate is on track. Try following up with prospects within 3 days to improve conversion.
              </p>
            </div>
          )}
          {winRate >= 50 && (
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <h3 className="font-medium text-green-800">Excellent Performance</h3>
              <p className="text-sm text-green-700 mt-1">
                Your win rate is above average! Consider increasing your prices or targeting larger projects.
              </p>
            </div>
          )}
          {totalProposals === 0 && (
            <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
              <h3 className="font-medium text-gray-800">Get Started</h3>
              <p className="text-sm text-gray-700 mt-1">
                Create your first proposal to start tracking your performance metrics.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
