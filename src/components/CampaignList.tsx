'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface Campaign {
  id: string
  name: string
  status: string
  subject: string
  createdAt: string
  stats: {
    total: number
    sent: number
    opened: number
    clicked: number
    replied: number
  }
}

export default function CampaignList() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchCampaigns()
  }, [])

  const fetchCampaigns = async () => {
    try {
      const response = await fetch('/api/campaigns')
      if (response.ok) {
        const data = await response.json()
        setCampaigns(data)
      }
    } catch (error) {
      console.error('Failed to fetch campaigns:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800'
      case 'paused':
        return 'bg-yellow-100 text-yellow-800'
      case 'completed':
        return 'bg-blue-100 text-blue-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (campaigns.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-lg shadow">
        <h3 className="text-lg font-medium text-gray-900">No campaigns yet</h3>
        <p className="mt-2 text-gray-500">Create your first campaign to get started.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-gray-900">Your Campaigns</h2>
      
      <div className="grid gap-4">
        {campaigns.map((campaign) => (
          <Link
            key={campaign.id}
            href={`/campaigns/${campaign.id}`}
            className="block bg-white rounded-lg shadow hover:shadow-md transition-shadow"
          >
            <div className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{campaign.name}</h3>
                  <p className="text-sm text-gray-500 mt-1">{campaign.subject}</p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                    campaign.status
                  )}`}
                >
                  {campaign.status}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-5 gap-4 text-center">
                <div className="bg-gray-50 rounded p-3">
                  <div className="text-2xl font-bold text-gray-900">{campaign.stats.total}</div>
                  <div className="text-xs text-gray-500">Total</div>
                </div>
                <div className="bg-blue-50 rounded p-3">
                  <div className="text-2xl font-bold text-blue-600">{campaign.stats.sent}</div>
                  <div className="text-xs text-gray-500">Sent</div>
                </div>
                <div className="bg-green-50 rounded p-3">
                  <div className="text-2xl font-bold text-green-600">{campaign.stats.opened}</div>
                  <div className="text-xs text-gray-500">Opened</div>
                </div>
                <div className="bg-purple-50 rounded p-3">
                  <div className="text-2xl font-bold text-purple-600">{campaign.stats.clicked}</div>
                  <div className="text-xs text-gray-500">Clicked</div>
                </div>
                <div className="bg-orange-50 rounded p-3">
                  <div className="text-2xl font-bold text-orange-600">{campaign.stats.replied}</div>
                  <div className="text-xs text-gray-500">Replied</div>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}