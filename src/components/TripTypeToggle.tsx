import { cn } from "@/lib/utils";

interface TripTypeToggleProps {
  isRoundTrip: boolean;
  onChange: (isRoundTrip: boolean) => void;
}

export function TripTypeToggle({ isRoundTrip, onChange }: TripTypeToggleProps) {
  return (
    <div className="inline-flex items-center rounded-xl bg-secondary/50 p-1 border border-border">
      <button
        onClick={() => onChange(false)}
        className={cn(
          "px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300",
          !isRoundTrip
            ? "bg-primary text-primary-foreground shadow-md"
            : "text-muted-foreground hover:text-foreground"
        )}
      >
        One Way
      </button>
      <button
        onClick={() => onChange(true)}
        className={cn(
          "px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300",
          isRoundTrip
            ? "bg-primary text-primary-foreground shadow-md"
            : "text-muted-foreground hover:text-foreground"
        )}
      >
        Round Trip
      </button>
    </div>
  );
}
