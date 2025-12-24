import { useState } from "react";
import { ArrowRightLeft, Bell, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AirportInput } from "./AirportInput";
import { DatePicker } from "./DatePicker";
import { BudgetSlider } from "./BudgetSlider";
import { TripTypeToggle } from "./TripTypeToggle";
import { toast } from "@/hooks/use-toast";
import { createAlert } from "@/lib/alerts";
import { useAuth } from "@/hooks/useAuth";
import { useQueryClient } from "@tanstack/react-query";

export function SearchForm() {
  const [departure, setDeparture] = useState("");
  const [destination, setDestination] = useState("");
  const [departureDate, setDepartureDate] = useState<Date | undefined>();
  const [returnDate, setReturnDate] = useState<Date | undefined>();
  const [budget, setBudget] = useState(500);
  const [isRoundTrip, setIsRoundTrip] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const handleSwapAirports = () => {
    const temp = departure;
    setDeparture(destination);
    setDestination(temp);
  };

  const handleSetAlert = async () => {
    if (!departure || !destination || !departureDate) {
      toast({
        title: "Missing information",
        description: "Please fill in all required fields to set an alert.",
        variant: "destructive",
      });
      return;
    }

    if (isRoundTrip && !returnDate) {
      toast({
        title: "Missing return date",
        description: "Please select a return date for round trip flights.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        from: departure,
        to: destination,
        departureDate: departureDate?.toISOString(),
        returnDate: returnDate?.toISOString() ?? null,
        budget,
        roundTrip: isRoundTrip,
        createdAt: new Date().toISOString(),
        email: user?.email ?? null,
      };

      await createAlert(payload);

      // Invalidate and refetch alerts
      await queryClient.invalidateQueries({ queryKey: ["alerts", user?.email] });

      toast({
        title: "Alert set",
        description: `We'll watch flights from ${departure} to ${destination} under $${budget}.`,
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Could not set alert. Please try again.";
      toast({
        title: "Alert failed",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto">
      <div className="glass rounded-2xl p-6 md:p-8 shadow-card animate-slide-up">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-accent" />
            <span className="text-sm font-medium text-muted-foreground">
              Find your perfect flight within budget
            </span>
          </div>
          <TripTypeToggle isRoundTrip={isRoundTrip} onChange={setIsRoundTrip} />
        </div>

        {/* Airport Inputs */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <AirportInput
            label="From"
            placeholder="Departure city or airport"
            value={departure}
            onChange={setDeparture}
            icon="departure"
          />

          <div className="flex items-end justify-center md:pb-3">
            <Button
              variant="icon"
              size="icon"
              onClick={handleSwapAirports}
              className="rounded-full hover:rotate-180 transition-transform duration-500"
            >
              <ArrowRightLeft className="w-4 h-4" />
            </Button>
          </div>

          <AirportInput
            label="To"
            placeholder="Destination city or airport"
            value={destination}
            onChange={setDestination}
            icon="arrival"
          />
        </div>

        {/* Date and Budget */}
        <div
          className={`grid grid-cols-1 gap-6 mb-8 ${
            isRoundTrip ? "md:grid-cols-3" : "md:grid-cols-2"
          }`}
        >
          <DatePicker
            label="Departure Date"
            date={departureDate}
            onDateChange={setDepartureDate}
          />
          {isRoundTrip && (
            <DatePicker
              label="Return Date"
              date={returnDate}
              onDateChange={setReturnDate}
              minDate={departureDate}
            />
          )}
          <BudgetSlider value={budget} onChange={setBudget} />
        </div>

        {/* Alert Button */}
        <Button
          variant="hero"
          size="xl"
          onClick={handleSetAlert}
          className="w-full"
          disabled={isSubmitting}
        >
          <Bell className="w-5 h-5" />
          {isSubmitting ? "Setting alert..." : "Set Alert"}
        </Button>

        {/* Quick Stats */}
        <div className="flex flex-wrap items-center justify-center gap-6 mt-6 pt-6 border-t border-border/50">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span>Real-time prices</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span>500+ airlines</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
            <span>Best price guarantee</span>
          </div>
        </div>
      </div>
    </div>
  );
}
