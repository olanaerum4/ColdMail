'use client'

import { useState } from 'react'
import Link from 'next/link'
import LeadImport from './CampaignDetail/LeadImport'

interface Lead {
  id: string
  email: string
  firstName: string | null
  lastName: string | null
  company: string | null
  title: string | null
  status: string
  sentAt: string | null
  openedAt: string | null
  clickedAt: string | null
  createdAt: string
}

interface Campaign {
  id: string
  name: string
  status: string
  subject: string
  body: string
  fromName: string
  fromEmail: string
  trackOpens: boolean
  trackClicks: boolean
  followUpEnabled: boolean
  followUpDelay: number
  followUpSubject: string | null
  followUpBody: string | null
  createdAt: string
  leads: Lead[]
  stats: {
    total: number
    pending: number
    sent: number
    opened: number
    clicked: number
    replied: number
    bounced: number
  }
}

interface CampaignDetailProps {
  campaign: Campaign
}

export default function CampaignDetail({ campaign }: CampaignDetailProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'leads' | 'settings'>('overview')
  const [sending, setSending] = useState(false)
  const [message, setMessage] = useState('')
  const [leads, setLeads] = useState(campaign.leads)
  const [stats, setStats] = useState(campaign.stats)

  const handleSend = async () => {
    if (stats.pending === 0) {
      setMessage('No pending leads to send to')
      return
    }

    setSending(true)
    setMessage('')

    try {
      const response = await fetch(`/api/campaigns/${campaign.id}/send`, {
        method: 'POST',
      })

      const data = await response.json()

      if (response.ok) {
        setMessage(`Sent ${data.sent} emails (${data.failed} failed)`)
        // Refresh the page to get updated stats
        window.location.reload()
      } else {
        setMessage(data.error || 'Failed to send emails')
      }
    } catch {
      setMessage('An error occurred')
    } finally {
      setSending(false)
    }
  }

  const handleLeadsImported = (newLeads: { id: string; email: string; firstName: string | null; lastName: string | null; company: string | null; title: string | null; status: string; createdAt: string }[]) => {
    setLeads((prev) => [...newLeads as Lead[], ...prev])
    setStats((prev) => ({
      ...prev,
      total: prev.total + newLeads.length,
      pending: prev.pending + newLeads.length,
    }))
    setActiveTab('leads')
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-gray-100 text-gray-800'
      case 'sent':
        return 'bg-blue-100 text-blue-800'
      case 'opened':
        return 'bg-green-100 text-green-800'
      case 'clicked':
        return 'bg-purple-100 text-purple-800'
      case 'replied':
        return 'bg-orange-100 text-orange-800'
      case 'bounced':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center space-x-4">
              <Link href="/" className="text-gray-500 hover:text-gray-700">
                ← Back
              </Link>
              <h1 className="text-xl font-bold text-gray-900">{campaign.name}</h1>
              <span
                className={`px-3 py-1 rounded-full text-xs font-medium ${
                  campaign.status === 'active'
                    ? 'bg-green-100 text-green-800'
                    : campaign.status === 'paused'
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-gray-100 text-gray-800'
                }`}
              >
                {campaign.status}
              </span>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => setActiveTab('overview')}
                className={`px-3 py-2 rounded-md text-sm font-medium ${
                  activeTab === 'overview'
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => setActiveTab('leads')}
                className={`px-3 py-2 rounded-md text-sm font-medium ${
                  activeTab === 'leads'
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                Leads ({stats.total})
              </button>
              <button
                onClick={() => setActiveTab('settings')}
                className={`px-3 py-2 rounded-md text-sm font-medium ${
                  activeTab === 'settings'
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                Settings
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {message && (
          <div
            className={`mb-4 p-4 rounded-md ${
              message.includes('Sent')
                ? 'bg-green-50 text-green-700'
                : 'bg-red-50 text-red-700'
            }`}
          >
            {message}
          </div>
        )}

        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-6 gap-4">
              <div className="bg-white rounded-lg shadow p-6 text-center">
                <div className="text-3xl font-bold text-gray-900">{stats.total}</div>
                <div className="text-sm text-gray-500">Total Leads</div>
              </div>
              <div className="bg-white rounded-lg shadow p-6 text-center">
                <div className="text-3xl font-bold text-gray-600">{stats.pending}</div>
                <div className="text-sm text-gray-500">Pending</div>
              </div>
              <div className="bg-white rounded-lg shadow p-6 text-center">
                <div className="text-3xl font-bold text-blue-600">{stats.sent}</div>
                <div className="text-sm text-gray-500">Sent</div>
              </div>
              <div className="bg-white rounded-lg shadow p-6 text-center">
                <div className="text-3xl font-bold text-green-600">{stats.opened}</div>
                <div className="text-sm text-gray-500">Opened</div>
              </div>
              <div className="bg-white rounded-lg shadow p-6 text-center">
                <div className="text-3xl font-bold text-purple-600">{stats.clicked}</div>
                <div className="text-sm text-gray-500">Clicked</div>
              </div>
              <div className="bg-white rounded-lg shadow p-6 text-center">
                <div className="text-3xl font-bold text-orange-600">{stats.replied}</div>
                <div className="text-sm text-gray-500">Replied</div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Email Preview</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">From</label>
                  <p className="text-gray-900">
                    {campaign.fromName} &lt;{campaign.fromEmail}&gt;
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Subject</label>
                  <p className="text-gray-900">{campaign.subject}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Body</label>
                  <div
                    className="mt-2 p-4 bg-gray-50 rounded-md prose max-w-none"
                    dangerouslySetInnerHTML={{
                      __html: campaign.body.includes('<')
                        ? campaign.body
                        : campaign.body.replace(/\n/g, '<br>'),
                    }}
                  />
                </div>
              </div>
            </div>

            {stats.pending > 0 && (
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Send Emails</h3>
                <p className="text-gray-600 mb-4">
                  You have {stats.pending} leads ready to receive emails.
                </p>
                <button
                  onClick={handleSend}
                  disabled={sending}
                  className="px-6 py-3 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 disabled:opacity-50"
                >
                  {sending ? 'Sending...' : `Send to ${stats.pending} Leads`}
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'leads' && (
          <div className="space-y-6">
            <LeadImport campaignId={campaign.id} onSuccess={handleLeadsImported} />

            <div className="bg-white rounded-lg shadow overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Company
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Sent
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Opened
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {leads.map((lead) => (
                    <tr key={lead.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {lead.email}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {lead.firstName} {lead.lastName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {lead.company || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(
                            lead.status
                          )}`}
                        >
                          {lead.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {lead.sentAt ? new Date(lead.sentAt).toLocaleDateString() : '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {lead.openedAt ? new Date(lead.openedAt).toLocaleDateString() : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Campaign Settings</h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-500">Tracking</label>
                <div className="mt-2 space-y-2">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      checked={campaign.trackOpens}
                      disabled
                      className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                    />
                    <span className="ml-2 text-sm text-gray-700">Track email opens</span>
                  </div>
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      checked={campaign.trackClicks}
                      disabled
                      className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                    />
                    <span className="ml-2 text-sm text-gray-700">Track link clicks</span>
                  </div>
                </div>
              </div>

              {campaign.followUpEnabled && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Follow-up</label>
                  <p className="mt-1 text-sm text-gray-700">
                    Enabled - {campaign.followUpDelay} days after initial email
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}