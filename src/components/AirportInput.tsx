import { useState } from "react";
import { Plane, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

interface AirportInputProps {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  icon: "departure" | "arrival";
}

const popularAirports = [
  { code: "JFK", city: "New York", country: "USA" },
  { code: "LAX", city: "Los Angeles", country: "USA" },
  { code: "LHR", city: "London", country: "UK" },
  { code: "CDG", city: "Paris", country: "France" },
  { code: "DXB", city: "Dubai", country: "UAE" },
  { code: "SIN", city: "Singapore", country: "Singapore" },
  { code: "HND", city: "Tokyo", country: "Japan" },
  { code: "SYD", city: "Sydney", country: "Australia" },
  { code: "FRA", city: "Frankfurt", country: "Germany" },
  { code: "AMS", city: "Amsterdam", country: "Netherlands" },
];

export function AirportInput({ label, placeholder, value, onChange, icon }: AirportInputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const filteredAirports = popularAirports.filter(
    (airport) =>
      airport.code.toLowerCase().includes(value.toLowerCase()) ||
      airport.city.toLowerCase().includes(value.toLowerCase())
  );

  const handleSelect = (airport: typeof popularAirports[0]) => {
    onChange(`${airport.city} (${airport.code})`);
    setShowSuggestions(false);
  };

  return (
    <div className="relative flex-1">
      <label className="block text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">
        {label}
      </label>
      <div
        className={cn(
          "relative flex items-center gap-3 rounded-xl border bg-secondary/30 px-4 py-3 transition-all duration-300",
          isFocused
            ? "border-primary ring-2 ring-primary/20 bg-secondary/50"
            : "border-border hover:border-muted-foreground/50"
        )}
      >
        <div className={cn(
          "flex items-center justify-center w-10 h-10 rounded-lg transition-colors",
          icon === "departure" ? "bg-primary/20 text-primary" : "bg-accent/20 text-accent"
        )}>
          {icon === "departure" ? (
            <Plane className="w-5 h-5 -rotate-45" />
          ) : (
            <MapPin className="w-5 h-5" />
          )}
        </div>
        <input
          type="text"
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setShowSuggestions(true);
          }}
          onFocus={() => {
            setIsFocused(true);
            setShowSuggestions(true);
          }}
          onBlur={() => {
            setIsFocused(false);
            setTimeout(() => setShowSuggestions(false), 200);
          }}
          placeholder={placeholder}
          className="flex-1 bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none text-base font-medium"
        />
      </div>

      {/* Suggestions Dropdown */}
      {showSuggestions && value.length > 0 && filteredAirports.length > 0 && (
        <div className="absolute z-50 w-full mt-2 py-2 rounded-xl border border-border bg-popover shadow-card animate-fade-in">
          {filteredAirports.slice(0, 5).map((airport) => (
            <button
              key={airport.code}
              onClick={() => handleSelect(airport)}
              className="w-full px-4 py-3 flex items-center gap-3 hover:bg-secondary/50 transition-colors text-left"
            >
              <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
                <span className="text-xs font-bold text-primary">{airport.code}</span>
              </div>
              <div>
                <p className="font-medium text-foreground">{airport.city}</p>
                <p className="text-sm text-muted-foreground">{airport.country}</p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
