/**
 * Structured security event logging for authentication, authorization,
 * rate limiting, and administrative actions.
 */

export type SecurityEventType =
  | 'AUTH_LOGIN_SUCCESS'
  | 'AUTH_LOGIN_FAILED'
  | 'AUTH_LOGOUT'
  | 'AUTH_UNAUTHORIZED_ACCESS'
  | 'ADMIN_ACCESS_GRANTED'
  | 'ADMIN_ACCESS_DENIED'
  | 'ADMIN_ACTION'
  | 'RATE_LIMIT_EXCEEDED'
  | 'UPLOAD_SIGNED'
  | 'UPLOAD_REJECTED'
  | 'VALIDATION_FAILED'

export interface SecurityEvent {
  type: SecurityEventType
  severity: 'INFO' | 'WARN' | 'HIGH' | 'CRITICAL'
  uid?: string
  email?: string
  ip?: string
  path?: string
  details?: Record<string, unknown>
}

export function logSecurityEvent(event: SecurityEvent): void {
  const payload = {
    timestamp: new Date().toISOString(),
    ...event,
  }

  if (event.severity === 'CRITICAL' || event.severity === 'HIGH') {
    console.error('[SECURITY]', JSON.stringify(payload))
  } else if (event.severity === 'WARN') {
    console.warn('[SECURITY]', JSON.stringify(payload))
  } else {
    console.info('[SECURITY]', JSON.stringify(payload))
  }
}
