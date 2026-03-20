'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'

const campaignSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  subject: z.string().min(1, 'Subject is required'),
  body: z.string().min(1, 'Body is required'),
  fromName: z.string().min(1, 'From name is required'),
  fromEmail: z.string().email('Invalid email'),
  trackOpens: z.boolean(),
  trackClicks: z.boolean(),
  followUpEnabled: z.boolean(),
  followUpDelay: z.number().min(1).max(30),
  followUpSubject: z.string().optional(),
  followUpBody: z.string().optional(),
})

type CampaignFormData = z.infer<typeof campaignSchema>

interface CampaignFormProps {
  onSuccess: () => void
}

export default function CampaignForm({ onSuccess }: CampaignFormProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<CampaignFormData>({
    resolver: zodResolver(campaignSchema),
    defaultValues: {
      trackOpens: true,
      trackClicks: true,
      followUpEnabled: false,
      followUpDelay: 3,
    },
  })

  const followUpEnabled = watch('followUpEnabled')

  const onSubmit = async (data: CampaignFormData) => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/campaigns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (response.ok) {
        onSuccess()
      } else {
        const errorData = await response.json()
        setError(errorData.error || 'Failed to create campaign')
      }
    } catch {
      setError('An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-lg shadow p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Create New Campaign</h2>

      {error && (
        <div className="bg-red-50 text-red-500 p-3 rounded mb-4 text-sm">{error}</div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700">Campaign Name</label>
          <input
            {...register('name')}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            placeholder="My Campaign"
          />
          {errors.name && (
            <p className="mt-1 text-sm text-red-500">{errors.name.message}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">From Name</label>
            <input
              {...register('fromName')}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="John Doe"
            />
            {errors.fromName && (
              <p className="mt-1 text-sm text-red-500">{errors.fromName.message}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">From Email</label>
            <input
              {...register('fromEmail')}
              type="email"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="john@example.com"
            />
            {errors.fromEmail && (
              <p className="mt-1 text-sm text-red-500">{errors.fromEmail.message}</p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Email Subject</label>
          <input
            {...register('subject')}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            placeholder="Hello {{name}}!"
          />
          {errors.subject && (
            <p className="mt-1 text-sm text-red-500">{errors.subject.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Email Body</label>
          <textarea
            {...register('body')}
            rows={8}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            placeholder="Hi {{name}},

I noticed {{company}}..."
          />
          {errors.body && (
            <p className="mt-1 text-sm text-red-500">{errors.body.message}</p>
          )}
          <p className="mt-1 text-sm text-gray-500">
            Use {'{{name}}'}, {'{{firstName}}'}, {'{{company}}'}, etc. for personalization
          </p>
        </div>

        <div className="flex space-x-6">
          <label className="flex items-center">
            <input
              type="checkbox"
              {...register('trackOpens')}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="ml-2 text-sm text-gray-700">Track opens</span>
          </label>
          <label className="flex items-center">
            <input
              type="checkbox"
              {...register('trackClicks')}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="ml-2 text-sm text-gray-700">Track clicks</span>
          </label>
        </div>

        <div className="border-t pt-6">
          <label className="flex items-center">
            <input
              type="checkbox"
              {...register('followUpEnabled')}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="ml-2 text-sm font-medium text-gray-700">Enable follow-up emails</span>
          </label>

          {followUpEnabled && (
            <div className="mt-4 space-y-4 pl-6">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Follow-up delay (days)
                </label>
                <input
                  type="number"
                  {...register('followUpDelay', { valueAsNumber: true })}
                  min={1}
                  max={30}
                  className="mt-1 block w-32 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Follow-up Subject
                </label>
                <input
                  {...register('followUpSubject')}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Re: {{subject}}"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Follow-up Body
                </label>
                <textarea
                  {...register('followUpBody')}
                  rows={4}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Just following up on my previous email..."
                />
              </div>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
        >
          {loading ? 'Creating...' : 'Create Campaign'}
        </button>
      </form>
    </div>
  )
}