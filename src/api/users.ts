import { authenticatedRequest } from './client'
import type { GetUserResponse } from './types'

export function getCurrentUser(): Promise<GetUserResponse> {
  return authenticatedRequest<GetUserResponse>('/api/v1/users/get_user')
}
