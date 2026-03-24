export interface AnalyzeResponse {
  keywords: string[]
}

export interface ApiError {
  error: string
  message: string
}

export async function analyzeContent(
  type: 'image' | 'text',
  content: string,
  options?: {
    model?: string
    apiKey?: string
    baseUrl?: string
  }
): Promise<AnalyzeResponse> {
  const response = await fetch('/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      type,
      content,
      ...options,
    }),
  })

  if (!response.ok) {
    const errorData: ApiError = await response.json().catch(() => ({
      error: 'UNKNOWN',
      message: '请求失败',
    }))
    throw new Error(errorData.message || `HTTP ${response.status}`)
  }

  return response.json()
}
