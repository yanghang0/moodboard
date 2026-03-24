import { useState } from 'react'
import { cn } from '@/lib/utils'
import { analyzeContent } from '@/lib/api'

interface SettingsProps {
  isOpen: boolean
  onClose: () => void
  onSave: (config: ApiConfig) => void
}

export interface ApiConfig {
  apiKey: string
  baseUrl: string
  model: string
}

export function Settings({ isOpen, onClose, onSave }: SettingsProps) {
  const [config, setConfig] = useState<ApiConfig>({
    apiKey: '',
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4o',
  })
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState<'success' | 'error' | null>(null)

  if (!isOpen) return null

  const handleTest = async () => {
    setTesting(true)
    setTestResult(null)
    try {
      await analyzeContent('text', '测试内容', config)
      setTestResult('success')
    } catch {
      setTestResult('error')
    } finally {
      setTesting(false)
    }
  }

  const handleSave = () => {
    onSave(config)
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-40">
      <div className="bg-paper-50 rounded-2xl p-6 w-96 shadow-note">
        <h2 className="font-serif text-xl mb-4">API 设置</h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm text-paper-300 mb-1">Base URL</label>
            <input
              type="text"
              value={config.baseUrl}
              onChange={(e) => setConfig({ ...config, baseUrl: e.target.value })}
              placeholder="https://api.openai.com/v1"
              className="w-full px-3 py-2 rounded-lg border border-paper-200 bg-white"
            />
          </div>

          <div>
            <label className="block text-sm text-paper-300 mb-1">Model</label>
            <input
              type="text"
              value={config.model}
              onChange={(e) => setConfig({ ...config, model: e.target.value })}
              placeholder="gpt-4o"
              className="w-full px-3 py-2 rounded-lg border border-paper-200 bg-white"
            />
          </div>

          <div>
            <label className="block text-sm text-paper-300 mb-1">API Key</label>
            <input
              type="password"
              value={config.apiKey}
              onChange={(e) => setConfig({ ...config, apiKey: e.target.value })}
              placeholder="sk-..."
              className="w-full px-3 py-2 rounded-lg border border-paper-200 bg-white"
            />
          </div>

          {testResult && (
            <div
              className={cn(
                'text-sm',
                testResult === 'success' ? 'text-emerald-600' : 'text-red-500'
              )}
            >
              {testResult === 'success' ? '✓ 连接成功' : '✗ 连接失败'}
            </div>
          )}

          <div className="flex gap-2 pt-2">
            <button
              onClick={handleTest}
              disabled={testing || !config.apiKey}
              className="px-4 py-2 rounded-lg border border-paper-200 hover:bg-paper-100 disabled:opacity-50"
            >
              {testing ? '测试中...' : '测试连接'}
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 rounded-lg bg-note-coral text-white hover:opacity-90"
            >
              保存
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-paper-200 hover:bg-paper-100"
            >
              取消
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
