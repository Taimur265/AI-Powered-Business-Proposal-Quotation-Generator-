'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

interface Client {
  id: string
  companyName: string
  contactPerson: string
  email: string
  industry: string | null
  companySize: string | null
  website: string | null
}

const projectTypes = [
  'Website Development',
  'Mobile App',
  'Branding/Logo Design',
  'Marketing Campaign',
  'Consulting/Strategy',
  'Content Writing',
  'Video Production',
  'E-commerce Development',
  'SEO/Digital Marketing',
  'Custom Software',
]

const tones = [
  { value: 'formal', label: 'Formal/Corporate' },
  { value: 'professional', label: 'Professional/Friendly' },
  { value: 'creative', label: 'Creative/Bold' },
  { value: 'technical', label: 'Technical/Detailed' },
]

const lengths = [
  { value: 'concise', label: 'Concise (3-5 pages)' },
  { value: 'standard', label: 'Standard (6-10 pages)' },
  { value: 'comprehensive', label: 'Comprehensive (10+ pages)' },
]

const pricingDisplays = [
  { value: 'single', label: 'Single project price' },
  { value: 'itemized', label: 'Itemized breakdown' },
  { value: 'tiered', label: 'Tiered packages (Good/Better/Best)' },
  { value: 'hourly', label: 'Hourly estimate' },
]

const sectionOptions = [
  { id: 'executiveSummary', label: 'Executive Summary', default: true },
  { id: 'problemStatement', label: 'Problem Statement', default: true },
  { id: 'proposedSolution', label: 'Proposed Solution', default: true },
  { id: 'scopeOfWork', label: 'Scope of Work', default: true },
  { id: 'deliverables', label: 'Deliverables', default: true },
  { id: 'timeline', label: 'Timeline/Milestones', default: true },
  { id: 'pricing', label: 'Pricing', default: true },
  { id: 'aboutUs', label: 'Team/About Us', default: false },
  { id: 'caseStudies', label: 'Case Studies', default: false },
  { id: 'termsConditions', label: 'Terms & Conditions', default: true },
  { id: 'nextSteps', label: 'Next Steps', default: true },
]

export default function NewProposalPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [clients, setClients] = useState<Client[]>([])
  const [step, setStep] = useState(1)

  const [formData, setFormData] = useState({
    clientId: '',
    projectType: '',
    projectTitle: '',
    projectDescription: '',
    projectGoals: '',
    timeline: '',
    budgetRange: '',
    painPoints: '',
    tone: 'professional',
    length: 'standard',
    pricingDisplay: 'single',
    currency: 'PKR',
    sections: sectionOptions.filter(s => s.default).map(s => s.id),
  })

  useEffect(() => {
    fetchClients()
  }, [])

  const fetchClients = async () => {
    try {
      const response = await fetch('/api/clients')
      if (response.ok) {
        const data = await response.json()
        setClients(data)
      }
    } catch (error) {
      console.error('Error fetching clients:', error)
    }
  }

  const toggleSection = (sectionId: string) => {
    setFormData(prev => ({
      ...prev,
      sections: prev.sections.includes(sectionId)
        ? prev.sections.filter(s => s !== sectionId)
        : [...prev.sections, sectionId]
    }))
  }

  const handleGenerate = async () => {
    if (!formData.clientId || !formData.projectType || !formData.projectTitle) {
      toast.error('Please fill in required fields')
      return
    }

    setIsGenerating(true)

    try {
      const response = await fetch('/api/proposals/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (!response.ok) throw new Error('Failed to generate proposal')

      const proposal = await response.json()
      toast.success('Proposal generated successfully!')
      router.push(`/proposals/${proposal.id}`)
    } catch (error) {
      toast.error('Failed to generate proposal')
    } finally {
      setIsGenerating(false)
    }
  }

  const selectedClient = clients.find(c => c.id === formData.clientId)

  return (
    <div>
      <div className="mb-8">
        <h1 className="page-header">Create New Proposal</h1>
        <p className="mt-2 text-sm text-gray-600">
          AI will generate a professional proposal based on your inputs
        </p>
      </div>

      {/* Progress Steps */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          {[1, 2, 3, 4].map((s) => (
            <div key={s} className="flex items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  step >= s ? 'bg-primary-600 text-white' : 'bg-gray-200 text-gray-600'
                }`}
              >
                {s}
              </div>
              {s < 4 && (
                <div className={`w-full h-1 mx-2 ${step > s ? 'bg-primary-600' : 'bg-gray-200'}`} style={{ width: '80px' }} />
              )}
            </div>
          ))}
        </div>
        <div className="flex justify-between mt-2 text-xs text-gray-500">
          <span>Client</span>
          <span>Project</span>
          <span>Details</span>
          <span>Preferences</span>
        </div>
      </div>

      {/* Step 1: Client Selection */}
      {step === 1 && (
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Select Client</h2>
          {clients.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500 mb-4">No clients found</p>
              <button
                onClick={() => router.push('/clients/new')}
                className="btn btn-primary"
              >
                Add Client First
              </button>
            </div>
          ) : (
            <div className="grid gap-3">
              {clients.map((client) => (
                <button
                  key={client.id}
                  onClick={() => setFormData({ ...formData, clientId: client.id })}
                  className={`p-4 border rounded-lg text-left hover:border-primary-500 transition-colors ${
                    formData.clientId === client.id ? 'border-primary-500 bg-primary-50' : 'border-gray-200'
                  }`}
                >
                  <div className="font-medium text-gray-900">{client.companyName}</div>
                  <div className="text-sm text-gray-500">{client.contactPerson} • {client.email}</div>
                  {client.industry && (
                    <span className="inline-block mt-1 px-2 py-0.5 text-xs bg-gray-100 rounded">
                      {client.industry}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
          <div className="mt-6 flex justify-end">
            <button
              onClick={() => setStep(2)}
              disabled={!formData.clientId}
              className="btn btn-primary"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Project Type */}
      {step === 2 && (
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Project Type</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {projectTypes.map((type) => (
              <button
                key={type}
                onClick={() => setFormData({ ...formData, projectType: type })}
                className={`p-3 border rounded-lg text-sm hover:border-primary-500 transition-colors ${
                  formData.projectType === type ? 'border-primary-500 bg-primary-50' : 'border-gray-200'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
          <div className="mt-6 flex justify-between">
            <button onClick={() => setStep(1)} className="btn btn-secondary">
              Back
            </button>
            <button
              onClick={() => setStep(3)}
              disabled={!formData.projectType}
              className="btn btn-primary"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Project Details */}
      {step === 3 && (
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Project Details</h2>
          <div className="space-y-4">
            <div>
              <label className="label">Project Title *</label>
              <input
                type="text"
                className="input"
                value={formData.projectTitle}
                onChange={(e) => setFormData({ ...formData, projectTitle: e.target.value })}
                placeholder="e.g., Website Redesign for Karachi Biryani House"
              />
            </div>
            <div>
              <label className="label">Project Description</label>
              <textarea
                className="input min-h-[100px]"
                value={formData.projectDescription}
                onChange={(e) => setFormData({ ...formData, projectDescription: e.target.value })}
                placeholder="Describe what the client asked for..."
              />
            </div>
            <div>
              <label className="label">Project Goals</label>
              <textarea
                className="input min-h-[80px]"
                value={formData.projectGoals}
                onChange={(e) => setFormData({ ...formData, projectGoals: e.target.value })}
                placeholder="What does the client want to achieve?"
              />
            </div>
            <div>
              <label className="label">Pain Points / Challenges</label>
              <textarea
                className="input min-h-[80px]"
                value={formData.painPoints}
                onChange={(e) => setFormData({ ...formData, painPoints: e.target.value })}
                placeholder="What problems or challenges did the client mention?"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Timeline Requirements</label>
                <input
                  type="text"
                  className="input"
                  value={formData.timeline}
                  onChange={(e) => setFormData({ ...formData, timeline: e.target.value })}
                  placeholder="e.g., 6 weeks"
                />
              </div>
              <div>
                <label className="label">Budget Range</label>
                <input
                  type="text"
                  className="input"
                  value={formData.budgetRange}
                  onChange={(e) => setFormData({ ...formData, budgetRange: e.target.value })}
                  placeholder="e.g., PKR 300,000 - 400,000"
                />
              </div>
            </div>
          </div>
          <div className="mt-6 flex justify-between">
            <button onClick={() => setStep(2)} className="btn btn-secondary">
              Back
            </button>
            <button
              onClick={() => setStep(4)}
              disabled={!formData.projectTitle}
              className="btn btn-primary"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Preferences */}
      {step === 4 && (
        <div className="space-y-6">
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Proposal Preferences</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">Tone</label>
                <select
                  className="input"
                  value={formData.tone}
                  onChange={(e) => setFormData({ ...formData, tone: e.target.value })}
                >
                  {tones.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Length</label>
                <select
                  className="input"
                  value={formData.length}
                  onChange={(e) => setFormData({ ...formData, length: e.target.value })}
                >
                  {lengths.map((l) => (
                    <option key={l.value} value={l.value}>{l.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Pricing Display</label>
                <select
                  className="input"
                  value={formData.pricingDisplay}
                  onChange={(e) => setFormData({ ...formData, pricingDisplay: e.target.value })}
                >
                  {pricingDisplays.map((p) => (
                    <option key={p.value} value={p.value}>{p.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Currency</label>
                <select
                  className="input"
                  value={formData.currency}
                  onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                >
                  <option value="PKR">PKR</option>
                  <option value="USD">USD</option>
                  <option value="AED">AED</option>
                  <option value="GBP">GBP</option>
                  <option value="EUR">EUR</option>
                </select>
              </div>
            </div>
          </div>

          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Include Sections</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {sectionOptions.map((section) => (
                <label
                  key={section.id}
                  className={`flex items-center p-3 border rounded-lg cursor-pointer hover:border-primary-500 ${
                    formData.sections.includes(section.id) ? 'border-primary-500 bg-primary-50' : 'border-gray-200'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={formData.sections.includes(section.id)}
                    onChange={() => toggleSection(section.id)}
                    className="mr-2"
                  />
                  <span className="text-sm">{section.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Summary */}
          <div className="card bg-gray-50">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Summary</h2>
            <div className="space-y-2 text-sm">
              <p><strong>Client:</strong> {selectedClient?.companyName}</p>
              <p><strong>Project:</strong> {formData.projectTitle}</p>
              <p><strong>Type:</strong> {formData.projectType}</p>
              <p><strong>Sections:</strong> {formData.sections.length} selected</p>
            </div>
          </div>

          <div className="flex justify-between">
            <button onClick={() => setStep(3)} className="btn btn-secondary">
              Back
            </button>
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="btn btn-primary"
            >
              {isGenerating ? 'Generating Proposal...' : 'Generate Proposal with AI'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
