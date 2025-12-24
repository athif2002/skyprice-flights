const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

interface CreateAlertPayload {
  from: string;
  to: string;
  departureDate: string | undefined;
  returnDate: string | null;
  budget: number;
  roundTrip: boolean;
  createdAt: string;
  email?: string | null;
}

export interface Alert {
  _id?: string;
  from: string;
  to: string;
  departureDate?: string;
  returnDate?: string | null;
  budget: number;
  roundTrip: boolean;
  createdAt: string;
  email?: string | null;
}

export async function createAlert(payload: CreateAlertPayload) {
  if (!API_BASE_URL) {
    throw new Error("Missing VITE_API_BASE_URL for alerts API.");
  }

  const response = await fetch(`${API_BASE_URL}/v1/alerts/create`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || "Failed to set alert.");
  }

  return response.json();
}

export async function fetchAlerts(email: string): Promise<Alert[]> {
  if (!API_BASE_URL) {
    throw new Error("Missing VITE_API_BASE_URL for alerts API.");
  }

  if (!email) {
    return [];
  }

  const response = await fetch(
    `${API_BASE_URL}/v1/alerts?email=${encodeURIComponent(email)}`,
    {
      method: "GET",
    },
  );

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || "Failed to load alerts.");
  }

  const data = await response.json();
  return Array.isArray(data) ? data : [];
}

