'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline'

interface Client {
  id: string
  companyName: string
  contactPerson: string
  email: string
}

interface LineItem {
  name: string
  description: string
  quantity: number
  rate: number
  amount: number
}

export default function NewQuotePage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [clients, setClients] = useState<Client[]>([])

  const [formData, setFormData] = useState({
    clientId: '',
    projectDescription: '',
    currency: 'PKR',
    taxRate: 0,
    discount: 0,
    discountType: 'percentage',
    paymentTerms: 'Net 14',
    notes: '',
    validDays: 30,
  })

  const [lineItems, setLineItems] = useState<LineItem[]>([
    { name: '', description: '', quantity: 1, rate: 0, amount: 0 }
  ])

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

  const updateLineItem = (index: number, field: keyof LineItem, value: any) => {
    const updated = [...lineItems]
    updated[index] = { ...updated[index], [field]: value }

    // Recalculate amount
    if (field === 'quantity' || field === 'rate') {
      updated[index].amount = updated[index].quantity * updated[index].rate
    }

    setLineItems(updated)
  }

  const addLineItem = () => {
    setLineItems([...lineItems, { name: '', description: '', quantity: 1, rate: 0, amount: 0 }])
  }

  const removeLineItem = (index: number) => {
    if (lineItems.length > 1) {
      setLineItems(lineItems.filter((_, i) => i !== index))
    }
  }

  // Calculate totals
  const subtotal = lineItems.reduce((sum, item) => sum + item.amount, 0)
  const discountAmount = formData.discountType === 'percentage'
    ? subtotal * (formData.discount / 100)
    : formData.discount
  const taxableAmount = subtotal - discountAmount
  const taxAmount = taxableAmount * (formData.taxRate / 100)
  const total = taxableAmount + taxAmount

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.clientId) {
      toast.error('Please select a client')
      return
    }

    if (lineItems.every(item => !item.name || item.amount === 0)) {
      toast.error('Please add at least one line item')
      return
    }

    setIsLoading(true)

    try {
      const response = await fetch('/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          lineItems: lineItems.filter(item => item.name && item.amount > 0),
          subtotal,
          discountAmount,
          taxAmount,
          total,
        }),
      })

      if (!response.ok) throw new Error('Failed to create quote')

      const quote = await response.json()
      toast.success('Quote created successfully!')
      router.push(`/quotes/${quote.id}`)
    } catch (error) {
      toast.error('Failed to create quote')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="page-header">Create Quote</h1>
        <p className="mt-2 text-sm text-gray-600">
          Generate a professional quotation quickly
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Client Selection */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Client</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Select Client *</label>
              <select
                className="input"
                value={formData.clientId}
                onChange={(e) => setFormData({ ...formData, clientId: e.target.value })}
                required
              >
                <option value="">Select a client</option>
                {clients.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.companyName} - {client.contactPerson}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Project Description</label>
              <input
                type="text"
                className="input"
                value={formData.projectDescription}
                onChange={(e) => setFormData({ ...formData, projectDescription: e.target.value })}
                placeholder="e.g., E-commerce website development"
              />
            </div>
          </div>
        </div>

        {/* Line Items */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Line Items</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 text-sm font-medium text-gray-600">Item</th>
                  <th className="text-left py-2 text-sm font-medium text-gray-600">Description</th>
                  <th className="text-right py-2 text-sm font-medium text-gray-600 w-20">Qty</th>
                  <th className="text-right py-2 text-sm font-medium text-gray-600 w-32">Rate</th>
                  <th className="text-right py-2 text-sm font-medium text-gray-600 w-32">Amount</th>
                  <th className="w-10"></th>
                </tr>
              </thead>
              <tbody>
                {lineItems.map((item, index) => (
                  <tr key={index} className="border-b">
                    <td className="py-2 pr-2">
                      <input
                        type="text"
                        className="input"
                        value={item.name}
                        onChange={(e) => updateLineItem(index, 'name', e.target.value)}
                        placeholder="Item name"
                      />
                    </td>
                    <td className="py-2 pr-2">
                      <input
                        type="text"
                        className="input"
                        value={item.description}
                        onChange={(e) => updateLineItem(index, 'description', e.target.value)}
                        placeholder="Description"
                      />
                    </td>
                    <td className="py-2 pr-2">
                      <input
                        type="number"
                        className="input text-right"
                        value={item.quantity}
                        onChange={(e) => updateLineItem(index, 'quantity', parseInt(e.target.value) || 0)}
                        min="1"
                      />
                    </td>
                    <td className="py-2 pr-2">
                      <input
                        type="number"
                        className="input text-right"
                        value={item.rate}
                        onChange={(e) => updateLineItem(index, 'rate', parseFloat(e.target.value) || 0)}
                        min="0"
                      />
                    </td>
                    <td className="py-2 pr-2 text-right font-medium">
                      {formData.currency} {item.amount.toLocaleString()}
                    </td>
                    <td className="py-2">
                      <button
                        type="button"
                        onClick={() => removeLineItem(index)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <TrashIcon className="h-5 w-5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button
            type="button"
            onClick={addLineItem}
            className="mt-4 btn btn-secondary"
          >
            <PlusIcon className="h-4 w-4 mr-2" />
            Add Line Item
          </button>
        </div>

        {/* Totals & Settings */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Settings */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Settings</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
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
                  </select>
                </div>
                <div>
                  <label className="label">Valid for (days)</label>
                  <input
                    type="number"
                    className="input"
                    value={formData.validDays}
                    onChange={(e) => setFormData({ ...formData, validDays: parseInt(e.target.value) || 30 })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Tax Rate (%)</label>
                  <input
                    type="number"
                    className="input"
                    value={formData.taxRate}
                    onChange={(e) => setFormData({ ...formData, taxRate: parseFloat(e.target.value) || 0 })}
                    min="0"
                    max="100"
                  />
                </div>
                <div>
                  <label className="label">Discount</label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      className="input"
                      value={formData.discount}
                      onChange={(e) => setFormData({ ...formData, discount: parseFloat(e.target.value) || 0 })}
                      min="0"
                    />
                    <select
                      className="input w-24"
                      value={formData.discountType}
                      onChange={(e) => setFormData({ ...formData, discountType: e.target.value })}
                    >
                      <option value="percentage">%</option>
                      <option value="fixed">Fixed</option>
                    </select>
                  </div>
                </div>
              </div>
              <div>
                <label className="label">Payment Terms</label>
                <select
                  className="input"
                  value={formData.paymentTerms}
                  onChange={(e) => setFormData({ ...formData, paymentTerms: e.target.value })}
                >
                  <option value="Due on Receipt">Due on Receipt</option>
                  <option value="Net 7">Net 7</option>
                  <option value="Net 14">Net 14</option>
                  <option value="Net 30">Net 30</option>
                  <option value="50% Upfront">50% Upfront, 50% on Completion</option>
                </select>
              </div>
              <div>
                <label className="label">Notes</label>
                <textarea
                  className="input min-h-[80px]"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Additional notes or terms..."
                />
              </div>
            </div>
          </div>

          {/* Totals */}
          <div className="card bg-gray-50">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Summary</h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal</span>
                <span className="font-medium">{formData.currency} {subtotal.toLocaleString()}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>-{formData.currency} {discountAmount.toLocaleString()}</span>
                </div>
              )}
              {taxAmount > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Tax ({formData.taxRate}%)</span>
                  <span>{formData.currency} {taxAmount.toLocaleString()}</span>
                </div>
              )}
              <div className="border-t pt-3">
                <div className="flex justify-between text-xl font-bold">
                  <span>Total</span>
                  <span>{formData.currency} {total.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-4">
          <button
            type="button"
            onClick={() => router.back()}
            className="btn btn-secondary"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="btn btn-primary"
          >
            {isLoading ? 'Creating...' : 'Create Quote'}
          </button>
        </div>
      </form>
    </div>
  )
}
