'use client'

import { useState } from 'react'
import toast from 'react-hot-toast'

interface ProposalActionsProps {
  proposalId: string
  status: string
}

export default function ProposalActions({ proposalId, status }: ProposalActionsProps) {
  const [isLoading, setIsLoading] = useState(false)

  const handleSend = async () => {
    setIsLoading(true)
    try {
      const response = await fetch(`/api/proposals/${proposalId}/send`, {
        method: 'POST',
      })
      if (!response.ok) throw new Error('Failed to send proposal')
      toast.success('Proposal sent successfully!')
      window.location.reload()
    } catch (error) {
      toast.error('Failed to send proposal')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDownload = async () => {
    toast.success('PDF generation coming soon!')
    // TODO: Implement PDF generation
  }

  return (
    <div className="flex gap-2">
      {status === 'draft' && (
        <button
          onClick={handleSend}
          disabled={isLoading}
          className="btn btn-primary"
        >
          {isLoading ? 'Sending...' : 'Send to Client'}
        </button>
      )}
      <button
        onClick={handleDownload}
        className="btn btn-secondary"
      >
        Download PDF
      </button>
    </div>
  )
}
