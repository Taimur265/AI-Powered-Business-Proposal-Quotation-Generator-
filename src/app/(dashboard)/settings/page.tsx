'use client'

import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'

export default function SettingsPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [profile, setProfile] = useState({
    businessName: '',
    email: '',
    phone: '',
    website: '',
    address: '',
    city: '',
    country: 'Pakistan',
    taxId: '',
    pricingStructure: 'project',
    defaultCurrency: 'PKR',
    bankName: '',
    bankAccount: '',
    iban: '',
    easypaisa: '',
    jazzcash: '',
    paymentTerms: 'Net 14',
    termsConditions: '',
  })

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      const response = await fetch('/api/profile')
      if (response.ok) {
        const data = await response.json()
        if (data) {
          setProfile(prev => ({ ...prev, ...data }))
        }
      }
    } catch (error) {
      console.error('Error fetching profile:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const response = await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile),
      })

      if (!response.ok) throw new Error('Failed to save profile')

      toast.success('Profile saved successfully!')
    } catch (error) {
      toast.error('Failed to save profile')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="page-header">Settings</h1>
        <p className="mt-2 text-sm text-gray-600">
          Manage your business profile and preferences
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Business Information */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Business Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Business Name *</label>
              <input
                type="text"
                className="input"
                value={profile.businessName}
                onChange={(e) => setProfile({ ...profile, businessName: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label">Email *</label>
              <input
                type="email"
                className="input"
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label">Phone</label>
              <input
                type="tel"
                className="input"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Website</label>
              <input
                type="url"
                className="input"
                value={profile.website}
                onChange={(e) => setProfile({ ...profile, website: e.target.value })}
              />
            </div>
            <div className="md:col-span-2">
              <label className="label">Address</label>
              <input
                type="text"
                className="input"
                value={profile.address}
                onChange={(e) => setProfile({ ...profile, address: e.target.value })}
              />
            </div>
            <div>
              <label className="label">City</label>
              <input
                type="text"
                className="input"
                value={profile.city}
                onChange={(e) => setProfile({ ...profile, city: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Tax ID (NTN/STRN)</label>
              <input
                type="text"
                className="input"
                value={profile.taxId}
                onChange={(e) => setProfile({ ...profile, taxId: e.target.value })}
              />
            </div>
          </div>
        </div>

        {/* Pricing & Currency */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Pricing & Currency</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Default Pricing Structure</label>
              <select
                className="input"
                value={profile.pricingStructure}
                onChange={(e) => setProfile({ ...profile, pricingStructure: e.target.value })}
              >
                <option value="hourly">Hourly</option>
                <option value="project">Project-based</option>
                <option value="retainer">Retainer</option>
              </select>
            </div>
            <div>
              <label className="label">Default Currency</label>
              <select
                className="input"
                value={profile.defaultCurrency}
                onChange={(e) => setProfile({ ...profile, defaultCurrency: e.target.value })}
              >
                <option value="PKR">PKR - Pakistani Rupee</option>
                <option value="USD">USD - US Dollar</option>
                <option value="AED">AED - UAE Dirham</option>
                <option value="GBP">GBP - British Pound</option>
                <option value="EUR">EUR - Euro</option>
                <option value="SAR">SAR - Saudi Riyal</option>
              </select>
            </div>
          </div>
        </div>

        {/* Payment Details */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Payment Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Bank Name</label>
              <input
                type="text"
                className="input"
                value={profile.bankName}
                onChange={(e) => setProfile({ ...profile, bankName: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Account Number</label>
              <input
                type="text"
                className="input"
                value={profile.bankAccount}
                onChange={(e) => setProfile({ ...profile, bankAccount: e.target.value })}
              />
            </div>
            <div>
              <label className="label">IBAN</label>
              <input
                type="text"
                className="input"
                value={profile.iban}
                onChange={(e) => setProfile({ ...profile, iban: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Default Payment Terms</label>
              <select
                className="input"
                value={profile.paymentTerms}
                onChange={(e) => setProfile({ ...profile, paymentTerms: e.target.value })}
              >
                <option value="Due on Receipt">Due on Receipt</option>
                <option value="Net 7">Net 7</option>
                <option value="Net 14">Net 14</option>
                <option value="Net 30">Net 30</option>
              </select>
            </div>
            <div>
              <label className="label">EasyPaisa Number</label>
              <input
                type="text"
                className="input"
                value={profile.easypaisa}
                onChange={(e) => setProfile({ ...profile, easypaisa: e.target.value })}
              />
            </div>
            <div>
              <label className="label">JazzCash Number</label>
              <input
                type="text"
                className="input"
                value={profile.jazzcash}
                onChange={(e) => setProfile({ ...profile, jazzcash: e.target.value })}
              />
            </div>
          </div>
        </div>

        {/* Terms & Conditions */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Default Terms & Conditions</h2>
          <textarea
            className="input min-h-[200px]"
            value={profile.termsConditions}
            onChange={(e) => setProfile({ ...profile, termsConditions: e.target.value })}
            placeholder="Enter your standard terms and conditions..."
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isLoading}
            className="btn btn-primary"
          >
            {isLoading ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  )
}
