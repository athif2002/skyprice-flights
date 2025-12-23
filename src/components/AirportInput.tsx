import { useState, useEffect, useMemo } from "react";
import { Plane, MapPin, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface Airport {
  ident: string;
  name: string;
  iata_code: string;
  local_code: string;
}

interface AirportInputProps {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  icon: "departure" | "arrival";
}

export function AirportInput({ label, placeholder, value, onChange, icon }: AirportInputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [airports, setAirports] = useState<Airport[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadAirports = async () => {
      try {
        const response = await fetch("/data/airport_codes.csv");
        const text = await response.text();
        const lines = text.split("\n").slice(1); // Skip header
        
        const parsed: Airport[] = lines
          .map((line) => {
            const parts = line.split(",");
            return {
              ident: parts[0]?.trim() || "",
              name: parts[2]?.trim() || "",
              iata_code: parts[3]?.trim() || "",
              local_code: parts[4]?.trim() || "",
            };
          })
          .filter((a) => a.name && (a.iata_code || a.local_code)); // Only airports with names and codes
        
        setAirports(parsed);
      } catch (error) {
        console.error("Failed to load airports:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadAirports();
  }, []);

  const filteredAirports = useMemo(() => {
    if (!value || value.length < 2) return [];
    
    const searchTerm = value.toLowerCase();
    return airports
      .filter(
        (airport) =>
          airport.name.toLowerCase().includes(searchTerm) ||
          airport.iata_code?.toLowerCase().includes(searchTerm) ||
          airport.local_code?.toLowerCase().includes(searchTerm)
      )
      .slice(0, 8);
  }, [value, airports]);

  const handleSelect = (airport: Airport) => {
    const code = airport.iata_code || airport.local_code;
    onChange(`${airport.name} (${code})`);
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
        {isLoading && <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />}
      </div>

      {/* Suggestions Dropdown */}
      {showSuggestions && value.length >= 2 && filteredAirports.length > 0 && (
        <div className="absolute z-50 w-full mt-2 py-2 rounded-xl border border-border bg-popover shadow-card animate-fade-in max-h-80 overflow-y-auto">
          {filteredAirports.map((airport, index) => {
            const code = airport.iata_code || airport.local_code;
            return (
              <button
                key={`${airport.ident}-${index}`}
                onClick={() => handleSelect(airport)}
                className="w-full px-4 py-3 flex items-center gap-3 hover:bg-secondary/50 transition-colors text-left"
              >
                <div className="w-12 h-10 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                  <span className="text-xs font-bold text-primary">{code}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-foreground truncate">{airport.name}</p>
                  <p className="text-xs text-muted-foreground">{airport.ident}</p>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* No results message */}
      {showSuggestions && value.length >= 2 && filteredAirports.length === 0 && !isLoading && (
        <div className="absolute z-50 w-full mt-2 py-4 px-4 rounded-xl border border-border bg-popover shadow-card animate-fade-in">
          <p className="text-sm text-muted-foreground text-center">No airports found</p>
        </div>
      )}
    </div>
  );
}
