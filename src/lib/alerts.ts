const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

interface CreateAlertPayload {
  from: string;
  to: string;
  departureDate?: string | undefined;
  returnDate?: string | null;
  budget?: number;
  roundTrip: boolean;
  createdAt: string;
  email?: string | null;
  alert_type: "single_date" | "date_range";
  start_range?: string;
  end_range?: string;
  price_mode: "cheapest" | "budget";
}

export interface Alert {
  _id?: string;
  from: string;
  to: string;
  departureDate?: string;
  returnDate?: string | null;
  budget?: number; // Made optional since price_mode can be "cheapest"
  roundTrip: boolean;
  createdAt: string;
  email?: string | null;
  alert_type?: "single_date" | "date_range";
  start_range?: string;
  end_range?: string;
  price_mode?: "cheapest" | "budget";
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

// Store last successful fetch per email to use on 304
const lastSuccessfulDataCache = new Map<string, Alert[]>();

export async function fetchAlerts(email: string): Promise<Alert[]> {
  if (!API_BASE_URL) {
    throw new Error("Missing VITE_API_BASE_URL for alerts API.");
  }

  if (!email) {
    return [];
  }

  // Normalize email (trim and lowercase for consistency)
  const normalizedEmail = email.trim().toLowerCase();
  
  const response = await fetch(
    `${API_BASE_URL}/v1/alerts?email=${encodeURIComponent(normalizedEmail)}`,
    {
      method: "GET",
      // Let browser handle caching naturally (no cache-control headers to avoid CORS issues)
    },
  );

  // Handle 304 Not Modified - return last successful data for this email
  if (response.status === 304) {
    console.log("Received 304 Not Modified - using cached data for", normalizedEmail);
    // Return last successful data for this email if available, otherwise empty array
    const cachedData = lastSuccessfulDataCache.get(normalizedEmail);
    if (cachedData) {
      return cachedData;
    }
    // If no cached data, return empty array (React Query will use placeholderData)
    return [];
  }

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || "Failed to load alerts.");
  }

  const data = await response.json();
  const parsedData = parseAlertsResponse(data);
  // Store successful data for this email for future 304 responses
  lastSuccessfulDataCache.set(normalizedEmail, parsedData);
  return parsedData;
}

function parseAlertsResponse(data: any): Alert[] {
  // Handle different response formats
  if (Array.isArray(data)) {
    console.log("Fetched alerts (array format):", data.length);
    return data;
  }
  
  // If response is wrapped in an object, try common property names
  if (data && typeof data === "object") {
    if (Array.isArray(data.data)) {
      console.log("Fetched alerts (data.data format):", data.data.length);
      return data.data;
    }
    if (Array.isArray(data.alerts)) {
      console.log("Fetched alerts (data.alerts format):", data.alerts.length);
      return data.alerts;
    }
    if (Array.isArray(data.results)) {
      console.log("Fetched alerts (data.results format):", data.results.length);
      return data.results;
    }
  }
  
  // Log unexpected format for debugging
  console.warn("Unexpected API response format:", data);
  return [];
}

export async function deleteAlert(alertId: string): Promise<void> {
  if (!API_BASE_URL) {
    throw new Error("Missing VITE_API_BASE_URL for alerts API.");
  }

  if (!alertId) {
    throw new Error("Alert ID is required to delete an alert.");
  }

  const response = await fetch(`${API_BASE_URL}/v1/alerts/${alertId}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || "Failed to delete alert.");
  }
}

export interface UpdateAlertPayload {
  from?: string;
  to?: string;
  departureDate?: string | undefined;
  returnDate?: string | null;
  budget?: number;
  roundTrip?: boolean;
  alert_type?: "single_date" | "date_range";
  start_range?: string;
  end_range?: string;
  price_mode?: "cheapest" | "budget";
}

export async function updateAlert(alertId: string, payload: UpdateAlertPayload): Promise<Alert> {
  if (!API_BASE_URL) {
    throw new Error("Missing VITE_API_BASE_URL for alerts API.");
  }

  if (!alertId) {
    throw new Error("Alert ID is required to update an alert.");
  }

  const response = await fetch(`${API_BASE_URL}/v1/alerts/${alertId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || "Failed to update alert.");
  }

  return response.json();
}

