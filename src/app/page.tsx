import Link from 'next/link'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import {
  DocumentTextIcon,
  CalculatorIcon,
  CurrencyDollarIcon,
  ChartBarIcon,
  SparklesIcon,
  ClockIcon,
} from '@heroicons/react/24/outline'

export default async function HomePage() {
  const session = await getServerSession(authOptions)

  if (session) {
    redirect('/dashboard')
  }

  const features = [
    {
      name: 'Smart Proposal Builder',
      description: 'AI generates complete proposals with executive summaries, scope of work, and pricing tailored to your client.',
      icon: SparklesIcon,
    },
    {
      name: 'Quick Quote Generator',
      description: 'Create professional quotations in under 2 minutes with automatic calculations and AI suggestions.',
      icon: CalculatorIcon,
    },
    {
      name: 'Invoice & Payments',
      description: 'Generate invoices, track payments, and send automatic reminders. Pakistan tax compliant.',
      icon: CurrencyDollarIcon,
    },
    {
      name: 'Analytics Dashboard',
      description: 'Track win rates, revenue, and get AI insights to improve your proposal performance.',
      icon: ChartBarIcon,
    },
    {
      name: 'Professional Templates',
      description: 'Industry-specific templates for tech, marketing, consulting, and more.',
      icon: DocumentTextIcon,
    },
    {
      name: 'Save Hours Weekly',
      description: 'Stop spending hours on proposals. Create winning documents in minutes, not days.',
      icon: ClockIcon,
    },
  ]

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <span className="text-xl font-bold text-primary-600">ProposalAI</span>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/login" className="text-gray-600 hover:text-gray-900">
                Sign in
              </Link>
              <Link href="/register" className="btn btn-primary">
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl md:text-6xl">
              <span className="block">Create Winning Proposals</span>
              <span className="block text-primary-600">with AI in Minutes</span>
            </h1>
            <p className="mt-6 max-w-2xl mx-auto text-xl text-gray-500">
              Stop spending hours on proposals. Our AI generates professional, personalized business proposals,
              quotations, and invoices that convert prospects into clients.
            </p>
            <div className="mt-10 flex justify-center gap-4">
              <Link href="/register" className="btn btn-primary text-lg px-8 py-3">
                Start Free Trial
              </Link>
              <Link href="/login" className="btn btn-secondary text-lg px-8 py-3">
                Sign In
              </Link>
            </div>
            <p className="mt-4 text-sm text-gray-400">
              No credit card required. 3 free proposals per month.
            </p>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-extrabold text-gray-900">
              Everything You Need to Win More Clients
            </h2>
            <p className="mt-4 text-lg text-gray-500">
              From AI-powered proposals to automated invoicing, we&apos;ve got you covered.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature) => (
              <div key={feature.name} className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow">
                <div className="flex items-center mb-4">
                  <div className="bg-primary-100 rounded-lg p-3">
                    <feature.icon className="h-6 w-6 text-primary-600" />
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {feature.name}
                </h3>
                <p className="text-gray-500">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* How It Works */}
      <div className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-extrabold text-gray-900">
              Create a Proposal in 3 Easy Steps
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-primary-600 text-white w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
                1
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Enter Client Details
              </h3>
              <p className="text-gray-500">
                Add your client information and project requirements. Our AI scrapes their website for context.
              </p>
            </div>
            <div className="text-center">
              <div className="bg-primary-600 text-white w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
                2
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                AI Generates Content
              </h3>
              <p className="text-gray-500">
                Our AI creates personalized executive summaries, scope of work, pricing, and more.
              </p>
            </div>
            <div className="text-center">
              <div className="bg-primary-600 text-white w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
                3
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Review & Send
              </h3>
              <p className="text-gray-500">
                Review the proposal, make any edits, and send it directly to your client. Track when they view it.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Pakistan-Specific Section */}
      <div className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-extrabold text-gray-900">
              Built for Pakistani Freelancers & Agencies
            </h2>
            <p className="mt-4 text-lg text-gray-500">
              Local features designed for the Pakistani market
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-lg p-6 text-center">
              <p className="text-2xl font-bold text-primary-600">PKR</p>
              <p className="text-sm text-gray-500 mt-2">Default Currency</p>
            </div>
            <div className="bg-white rounded-lg p-6 text-center">
              <p className="text-2xl font-bold text-primary-600">16%</p>
              <p className="text-sm text-gray-500 mt-2">GST Calculation</p>
            </div>
            <div className="bg-white rounded-lg p-6 text-center">
              <p className="text-2xl font-bold text-primary-600">EasyPaisa</p>
              <p className="text-sm text-gray-500 mt-2">Payment Support</p>
            </div>
            <div className="bg-white rounded-lg p-6 text-center">
              <p className="text-2xl font-bold text-primary-600">NTN</p>
              <p className="text-sm text-gray-500 mt-2">Tax ID Support</p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-24 bg-primary-600">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-extrabold text-white">
            Ready to Win More Clients?
          </h2>
          <p className="mt-4 text-xl text-primary-100">
            Join thousands of freelancers and agencies who save hours every week with ProposalAI.
          </p>
          <div className="mt-8">
            <Link
              href="/register"
              className="inline-flex items-center px-8 py-4 border border-transparent text-lg font-medium rounded-md text-primary-600 bg-white hover:bg-primary-50"
            >
              Start Your Free Trial
            </Link>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="text-white mb-4 md:mb-0">
              <span className="text-xl font-bold">ProposalAI</span>
              <p className="text-gray-400 text-sm mt-1">
                AI-Powered Business Proposal Generator
              </p>
            </div>
            <div className="flex gap-6 text-gray-400 text-sm">
              <a href="#" className="hover:text-white">Terms</a>
              <a href="#" className="hover:text-white">Privacy</a>
              <a href="#" className="hover:text-white">Contact</a>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-gray-800 text-center text-gray-400 text-sm">
            &copy; 2025 ProposalAI. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  )
}
