/**
 * Centralized RSVP Deadline Validation
 * Primary configuration source: config/deadline.json
 */
import deadlineConfig from '../../config/deadline.json';
import { getApiBase } from './navigation';

export const RSVP_DEADLINE_ISO: string = deadlineConfig.deadlineIso;
export const RSVP_DEADLINE_TEXT: string = deadlineConfig.deadlineText;
export const RSVP_DEADLINE_MS: number = new Date(RSVP_DEADLINE_ISO).getTime();

// Dynamic state synced from API if available
let remoteExpired: boolean | null = null;
let remoteDeadlineText: string = RSVP_DEADLINE_TEXT;

/**
 * Returns true if the RSVP deadline has passed.
 * Also supports URL parameter for testing: ?expired=true or ?expired=false
 */
export function isRsvpExpired(): boolean {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const expiredParam = params.get('expired');
    if (expiredParam === 'true' || expiredParam === '1') return true;
    if (expiredParam === 'false' || expiredParam === '0') return false;
  }

  if (remoteExpired !== null) {
    return remoteExpired;
  }

  return Date.now() >= RSVP_DEADLINE_MS;
}

/**
 * Human-readable deadline description (e.g. "20 de noviembre a las 24:00 horas")
 */
export function getDeadlineText(): string {
  return remoteDeadlineText || RSVP_DEADLINE_TEXT;
}

/**
 * Standard message when RSVP is closed
 */
export function getDeadlineExpiredMessage(): string {
  return `El plazo para confirmar asistencia finalizó el ${getDeadlineText()}.`;
}

// Background sync with API endpoint for instant updates without rebuilding frontend
if (typeof window !== 'undefined') {
  const apiBase = getApiBase();

  fetch(`${apiBase}/deadline.php`)
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      if (data && data.success) {
        remoteExpired = Boolean(data.isExpired);
        if (data.deadlineText) {
          remoteDeadlineText = data.deadlineText;
        }
      }
    })
    .catch(() => {
      // Graceful fallback to bundled config
    });
}
