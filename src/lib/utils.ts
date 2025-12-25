import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Extracts IATA code from airport string.
 * Handles formats like "Airport Name (IATA_CODE)" or just "IATA_CODE"
 * @param airportString - The airport string that may contain name and IATA code
 * @returns The IATA code (3-letter code)
 */
export function extractIataCode(airportString: string): string {
  if (!airportString) return "";
  
  // Check if it's in format "Name (IATA_CODE)"
  const match = airportString.match(/\(([A-Z]{3})\)$/);
  if (match) {
    return match[1];
  }
  
  // If it's already just a 3-letter code, return it
  if (/^[A-Z]{3}$/i.test(airportString.trim())) {
    return airportString.trim().toUpperCase();
  }
  
  // Fallback: return the original string (might already be IATA code from API)
  return airportString.trim();
}
