'use client'

import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'

interface LeadImportProps {
  campaignId: string
  onSuccess: (leads: { id: string; email: string; firstName: string | null; lastName: string | null; company: string | null; title: string | null; status: string; createdAt: string }[]) => void
}

export default function LeadImport({ campaignId, onSuccess }: LeadImportProps) {
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState('')

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return

    const file = acceptedFiles[0]
    
    // Validate file type
    if (!file.name.endsWith('.csv')) {
      setMessage('Please upload a CSV file')
      return
    }

    setUploading(true)
    setMessage('')

    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await fetch(`/api/campaigns/${campaignId}/leads`, {
        method: 'POST',
        body: formData,
      })

      const data = await response.json()

      if (response.ok) {
        setMessage(`Successfully imported ${data.count} leads`)
        onSuccess(data.leads)
      } else {
        setMessage(data.error || 'Failed to import leads')
      }
    } catch {
      setMessage('An error occurred while uploading')
    } finally {
      setUploading(false)
    }
  }, [campaignId, onSuccess])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
    },
    multiple: false,
  })

  const downloadTemplate = () => {
    const template = 'email,firstName,lastName,company,title,website\n'
      + 'john@example.com,John,Doe,Acme Inc,CEO,https://acme.com\n'
      + 'jane@example.com,Jane,Smith,Tech Corp,Marketing Director,https://techcorp.com'
    
    const blob = new Blob([template], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'leads-template.csv'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium text-gray-900">Import Leads</h3>
        <button
          onClick={downloadTemplate}
          className="text-sm text-blue-600 hover:text-blue-800"
        >
          Download CSV Template
        </button>
      </div>

      {message && (
        <div
          className={`mb-4 p-3 rounded text-sm ${
            message.includes('Successfully')
              ? 'bg-green-50 text-green-700'
              : 'bg-red-50 text-red-700'
          }`}
        >
          {message}
        </div>
      )}

      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
          isDragActive
            ? 'border-blue-500 bg-blue-50'
            : 'border-gray-300 hover:border-gray-400'
        }`}
      >
        <input {...getInputProps()} />
        
        {uploading ? (
          <div className="flex flex-col items-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-2"></div>
            <p className="text-gray-600">Uploading...</p>
          </div>
        ) : (
          <div>
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              stroke="currentColor"
              fill="none"
              viewBox="0 0 48 48"
            >
              <path
                d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <p className="mt-2 text-sm text-gray-600">
              {isDragActive ? (
                'Drop the CSV file here...'
              ) : (
                <>
                  <span className="font-medium text-blue-600">Click to upload</span> or drag and drop
                </>
              )}
            </p>
            <p className="mt-1 text-xs text-gray-500">CSV files only</p>
          </div>
        )}
      </div>

      <div className="mt-4 text-sm text-gray-500">
        <p className="font-medium">Expected CSV columns:</p>
        <ul className="list-disc list-inside mt-1 space-y-1">
          <li><code className="bg-gray-100 px-1 rounded">email</code> (required)</li>
          <li><code className="bg-gray-100 px-1 rounded">firstName</code> / <code className="bg-gray-100 px-1 rounded">first name</code></li>
          <li><code className="bg-gray-100 px-1 rounded">lastName</code> / <code className="bg-gray-100 px-1 rounded">last name</code></li>
          <li><code className="bg-gray-100 px-1 rounded">company</code></li>
          <li><code className="bg-gray-100 px-1 rounded">title</code> / <code className="bg-gray-100 px-1 rounded">position</code></li>
          <li><code className="bg-gray-100 px-1 rounded">website</code></li>
        </ul>
        <p className="mt-2 text-xs">
          Use {'{{firstName}}'}, {'{{company}}'}, etc. in your email templates to personalize.
        </p>
      </div>
    </div>
  )
}