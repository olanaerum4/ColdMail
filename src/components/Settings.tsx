'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'

interface SmtpSettings {
  host: string
  port: number
  secure: boolean
  username: string
  fromName: string
  fromEmail: string
}

export default function Settings() {
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const { register, handleSubmit, reset } = useForm<SmtpSettings>()

  useEffect(() => {
    const loadSettings = async () => {
      setLoading(true)
      try {
        const response = await fetch('/api/settings/smtp')
        if (response.ok) {
          const data = await response.json()
          if (data) {
            reset(data)
          }
        }
      } catch {
        console.error('Failed to fetch settings')
      } finally {
        setLoading(false)
      }
    }
    loadSettings()
  }, [reset])

  const onSubmit = async (data: SmtpSettings) => {
    setSaving(true)
    setMessage('')

    try {
      const response = await fetch('/api/settings/smtp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          password: (document.getElementById('password') as HTMLInputElement)?.value,
        }),
      })

      if (response.ok) {
        setMessage('Settings saved successfully!')
      } else {
        const errorData = await response.json()
        setMessage(errorData.error || 'Failed to save settings')
      }
    } catch {
      setMessage('An error occurred')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-lg shadow p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">SMTP Settings</h2>

      {message && (
        <div
          className={`p-3 rounded mb-4 text-sm ${
            message.includes('success')
              ? 'bg-green-50 text-green-500'
              : 'bg-red-50 text-red-500'
          }`}
        >
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">SMTP Host</label>
            <input
              {...register('host')}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="smtp.gmail.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Port</label>
            <input
              type="number"
              {...register('port', { valueAsNumber: true })}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="587"
            />
          </div>
        </div>

        <div>
          <label className="flex items-center">
            <input
              type="checkbox"
              {...register('secure')}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="ml-2 text-sm text-gray-700">Use SSL/TLS (port 465)</span>
          </label>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Username</label>
          <input
            {...register('username')}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            placeholder="your-email@gmail.com"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Password / App Password</label>
          <input
            id="password"
            type="password"
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            placeholder="••••••••"
          />
          <p className="mt-1 text-sm text-gray-500">
            For Gmail, use an{' '}
            <a
              href="https://myaccount.google.com/apppasswords"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline"
            >
              App Password
            </a>
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">From Name</label>
            <input
              {...register('fromName')}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="John Doe"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">From Email</label>
            <input
              {...register('fromEmail')}
              type="email"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="john@example.com"
            />
          </div>
        </div>

        <div className="bg-gray-50 p-4 rounded-md">
          <h4 className="text-sm font-medium text-gray-900 mb-2">Common SMTP Settings</h4>
          <div className="text-sm text-gray-600 space-y-1">
            <p>
              <strong>Gmail:</strong> smtp.gmail.com, port 587, secure: no (use app password)
            </p>
            <p>
              <strong>Outlook:</strong> smtp.office365.com, port 587, secure: no
            </p>
            <p>
              <strong>SendGrid:</strong> smtp.sendgrid.net, port 587, secure: no
            </p>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </form>
    </div>
  )
}