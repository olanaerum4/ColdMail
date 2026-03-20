'use client'

import { useState } from 'react'
import { signOut } from 'next-auth/react'
import CampaignList from './CampaignList'
import CampaignForm from './CampaignForm'
import Settings from './Settings'

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<'campaigns' | 'new' | 'settings'>('campaigns')
  const [refreshKey, setRefreshKey] = useState(0)

  const handleCampaignCreated = () => {
    setActiveTab('campaigns')
    setRefreshKey((prev) => prev + 1)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-gray-900">Cold Email Tool</h1>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setActiveTab('campaigns')}
                className={`px-3 py-2 rounded-md text-sm font-medium ${
                  activeTab === 'campaigns'
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                Campaigns
              </button>
              <button
                onClick={() => setActiveTab('new')}
                className={`px-3 py-2 rounded-md text-sm font-medium ${
                  activeTab === 'new'
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                New Campaign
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
              <button
                onClick={() => signOut()}
                className="px-3 py-2 rounded-md text-sm font-medium text-red-600 hover:bg-red-50"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'campaigns' && <CampaignList key={refreshKey} />}
        {activeTab === 'new' && <CampaignForm onSuccess={handleCampaignCreated} />}
        {activeTab === 'settings' && <Settings />}
      </main>
    </div>
  )
}