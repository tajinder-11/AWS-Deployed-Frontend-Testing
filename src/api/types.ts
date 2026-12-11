export interface SignupRequest {
  name: string
  email: string
  password: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RefreshTokenRequest {
  refresh_token: string
}

export interface ForgotPasswordRequest {
  email: string
}

export interface ResetPasswordRequest {
  email: string
  otp: string
  new_password: string
}

export interface TokenResponse {
  access_token: string
  refresh_token: string
  token_type: string
}

export interface MessageResponse {
  message: string
}

export interface User {
  _id: string
  name: string
  email: string
}

export interface GetUserResponse {
  message: string
  user: User
}

export interface RootResponse {
  message: string
}

export interface HealthResponse {
  status: string
  database?: string
}
