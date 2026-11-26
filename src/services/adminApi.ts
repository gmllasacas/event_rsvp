import { getApiBase } from '../utils/navigation';

export interface AdminGuest {
  id: number;
  dni: string;
  name: string;
  passes: number;
  rsvpStatus: 'confirmed' | 'declined' | 'pending';
  songRequests?: string;
  confirmedAt?: string | null;
  createdAt?: string;
}

export interface AdminStats {
  totalGuests: number;
  totalPasses: number;
  confirmedGuests: number;
  confirmedPasses: number;
  declinedGuests: number;
  pendingGuests: number;
  songsCount: number;
  confirmationRate: number;
}

export interface SongEntry {
  id: number;
  dni: string;
  guestName: string;
  requests: string;
}

// API base path dynamically resolved via getApiBase()

export async function adminLogin(password: string) {
  const apiBase = getApiBase();
  const res = await fetch(`${apiBase}/admin.php?action=login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  return res.json();
}

export async function fetchAdminStats(token: string) {
  const apiBase = getApiBase();
  const res = await fetch(`${apiBase}/admin.php?action=stats`, {
    headers: { 'X-Admin-Token': token },
  });
  return res.json();
}

export async function fetchAdminGuests(token: string, search = '', status = 'all') {
  const apiBase = getApiBase();
  const params = new URLSearchParams({ action: 'guests' });
  if (search) params.append('search', search);
  if (status && status !== 'all') params.append('status', status);

  const res = await fetch(`${apiBase}/admin.php?${params.toString()}`, {
    headers: { 'X-Admin-Token': token },
  });
  return res.json();
}

export async function saveGuest(token: string, guest: Partial<AdminGuest>) {
  const apiBase = getApiBase();
  const res = await fetch(`${apiBase}/admin.php?action=save_guest`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Admin-Token': token,
    },
    body: JSON.stringify(guest),
  });
  return res.json();
}

export async function deleteGuest(token: string, id: number) {
  const apiBase = getApiBase();
  const res = await fetch(`${apiBase}/admin.php?action=delete_guest`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Admin-Token': token,
    },
    body: JSON.stringify({ id }),
  });
  return res.json();
}

export async function updateGuestRsvp(token: string, id: number, status: 'confirmed' | 'declined' | 'pending') {
  const apiBase = getApiBase();
  const res = await fetch(`${apiBase}/admin.php?action=update_rsvp`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Admin-Token': token,
    },
    body: JSON.stringify({ id, status }),
  });
  return res.json();
}

export async function fetchAdminSongs(token: string) {
  const apiBase = getApiBase();
  const res = await fetch(`${apiBase}/admin.php?action=songs`, {
    headers: { 'X-Admin-Token': token },
  });
  return res.json();
}

export function getCsvExportUrl(token: string): string {
  const apiBase = getApiBase();
  return `${apiBase}/admin.php?action=export_csv&token=${encodeURIComponent(token)}`;
}

