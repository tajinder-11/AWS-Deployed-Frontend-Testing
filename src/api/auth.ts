import { publicRequest } from './client'
import type {
  ForgotPasswordRequest,
  LoginRequest,
  MessageResponse,
  RefreshTokenRequest,
  ResetPasswordRequest,
  SignupRequest,
  TokenResponse,
} from './types'

export function signup(payload: SignupRequest): Promise<TokenResponse> {
  return publicRequest<TokenResponse>('/api/v1/auth/signup', {
    method: 'POST',
    body: payload,
  })
}

export function login(payload: LoginRequest): Promise<TokenResponse> {
  return publicRequest<TokenResponse>('/api/v1/auth/login', {
    method: 'POST',
    body: payload,
  })
}

export function refresh(payload: RefreshTokenRequest): Promise<TokenResponse> {
  return publicRequest<TokenResponse>('/api/v1/auth/refresh', {
    method: 'POST',
    body: payload,
  })
}

export function logout(payload: RefreshTokenRequest): Promise<MessageResponse> {
  return publicRequest<MessageResponse>('/api/v1/auth/logout', {
    method: 'POST',
    body: payload,
  })
}

export function forgotPassword(
  payload: ForgotPasswordRequest,
): Promise<MessageResponse> {
  return publicRequest<MessageResponse>('/api/v1/auth/forgot-password', {
    method: 'POST',
    body: payload,
  })
}

export function resetPassword(
  payload: ResetPasswordRequest,
): Promise<MessageResponse> {
  return publicRequest<MessageResponse>('/api/v1/auth/reset-password', {
    method: 'POST',
    body: payload,
  })
}

