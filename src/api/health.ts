import { publicRequest } from './client'
import type { HealthResponse, RootResponse } from './types'

export function getRoot(): Promise<RootResponse> {
  return publicRequest<RootResponse>('/')
}

export function getHealth(): Promise<HealthResponse> {
  return publicRequest<HealthResponse>('/health')
}
