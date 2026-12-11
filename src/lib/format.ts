export function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')
}

export function maskToken(token: string | undefined): string {
  if (!token) return '—'
  if (token.length <= 16) return token
  return `${token.slice(0, 8)}…${token.slice(-6)}`
}
