import { ApiError } from '@/api'

export interface NormalizedError {
  message: string
  details: string[]
}

export function getErrorMessage(error: unknown): NormalizedError {
  if (error instanceof ApiError) {
    return {
      message: error.message,
      details: error.details.filter((detail) => detail !== error.message),
    }
  }
  if (error instanceof Error) {
    return { message: error.message, details: [] }
  }
  return { message: 'Something went wrong. Please try again.', details: [] }
}
