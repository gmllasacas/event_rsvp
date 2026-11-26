import { getApiBase } from '../utils/navigation';

export interface Guest {
  id: number;
  dni: string;
  name: string;
  passes: number;
  rsvpStatus: 'pending' | 'confirmed' | 'declined';
  songRequests?: string;
  confirmedAt: string | null;
  table_number?: string;
}

export interface VerifyResponse {
  success: boolean;
  message: string;
  guest?: Guest;
}

export interface RsvpResponse {
  success: boolean;
  message: string;
  guest?: Guest;
}

// API base path dynamically resolved via getApiBase()

/**
 * Verify guest DNI against SQLite database
 */
export async function verifyDni(dni: string): Promise<VerifyResponse> {
  const cleanDni = dni.trim();
  const apiBase = getApiBase();

  try {
    const response = await fetch(`${apiBase}/verify.php`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({ dni: cleanDni }),
    });

    const data: VerifyResponse = await response.json();
    return data;
  } catch (error) {
    console.error('Error verifying DNI:', error);
    return {
      success: false,
      message: 'No se pudo conectar con el servidor. Intente nuevamente.',
    };
  }
}

/**
 * Submit or update RSVP status in SQLite database
 */
export async function submitRsvp(
  dni: string, 
  status?: 'confirmed' | 'declined',
  songRequests?: string,
  passes?: number
): Promise<RsvpResponse> {
  const cleanDni = dni.trim();
  const apiBase = getApiBase();

  const payload: Record<string, any> = { dni: cleanDni };
  if (status !== undefined) {
    payload.status = status;
  }
  if (songRequests !== undefined) {
    payload.song_requests = songRequests;
  }
  if (passes !== undefined) {
    payload.passes = passes;
  }

  try {
    const response = await fetch(`${apiBase}/rsvp.php`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data: RsvpResponse = await response.json();
    return data;
  } catch (error) {
    console.error('Error submitting RSVP:', error);
    return {
      success: false,
      message: 'No se pudo actualizar su asistencia. Intente nuevamente.',
    };
  }
}

/**
 * Update guest details (passes and song requests) in SQLite database
 */
export async function updateGuestDetails(
  dni: string,
  passes: number,
  songRequests: string
): Promise<RsvpResponse> {
  return submitRsvp(dni, undefined, songRequests, passes);
}

/**
 * Save song suggestions list to SQLite database
 */
export async function saveSongRequests(dni: string, songRequests: string): Promise<RsvpResponse> {
  const cleanDni = dni.trim();
  const apiBase = getApiBase();

  try {
    const response = await fetch(`${apiBase}/rsvp.php`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({ dni: cleanDni, song_requests: songRequests }),
    });

    const data: RsvpResponse = await response.json();
    return data;
  } catch (error) {
    console.error('Error saving song requests:', error);
    return {
      success: false,
      message: 'No se pudo guardar la lista de canciones. Intente nuevamente.',
    };
  }
}
