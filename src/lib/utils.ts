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

/**
 * Formats a Date object as a date-only string (YYYY-MM-DD) to avoid timezone issues.
 * This preserves the exact date the user selected without timezone conversion.
 * @param date - The Date object to format
 * @returns Date string in YYYY-MM-DD format, or undefined if date is undefined
 */
export function formatDateOnly(date: Date | undefined): string | undefined {
  if (!date) return undefined;
  
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  
  return `${year}-${month}-${day}`;
}
