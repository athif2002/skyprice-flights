import { useState } from "react";
import { ArrowRightLeft, Bell, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AirportInput } from "./AirportInput";
import { DatePicker } from "./DatePicker";
import { DateRangePicker } from "./DateRangePicker";
import { BudgetSlider } from "./BudgetSlider";
import { TripTypeToggle } from "./TripTypeToggle";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { createAlert } from "@/lib/alerts";
import { useAuth } from "@/hooks/useAuth";
import { useQueryClient } from "@tanstack/react-query";
import { extractIataCode } from "@/lib/utils";

export function SearchForm() {
  const [departure, setDeparture] = useState("");
  const [destination, setDestination] = useState("");
  const [departureDateType, setDepartureDateType] = useState<
    "single_date" | "date_range"
  >("single_date");
  const [departureDate, setDepartureDate] = useState<Date | undefined>();
  const [startRange, setStartRange] = useState<Date | undefined>();
  const [endRange, setEndRange] = useState<Date | undefined>();
  const [returnDate, setReturnDate] = useState<Date | undefined>();
  const [priceMode, setPriceMode] = useState<"cheapest" | "budget">("budget");
  const [budget, setBudget] = useState(50000);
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
    if (!departure || !destination) {
      toast({
        title: "Missing information",
        description: "Please fill in all required fields to set an alert.",
        variant: "destructive",
      });
      return;
    }

    if (departureDateType === "single_date" && !departureDate) {
      toast({
        title: "Missing departure date",
        description: "Please select a departure date.",
        variant: "destructive",
      });
      return;
    }

    if (departureDateType === "date_range" && (!startRange || !endRange)) {
      toast({
        title: "Missing date range",
        description: "Please select both start and end dates for the range.",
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
      const payload: any = {
        from: extractIataCode(departure),
        to: extractIataCode(destination),
        roundTrip: isRoundTrip,
        createdAt: new Date().toISOString(),
        email: user?.email ?? null,
        alert_type: departureDateType,
        price_mode: priceMode,
      };

      // Only include budget if price_mode is "budget"
      if (priceMode === "budget") {
        payload.budget = Math.round(budget * 1.1); // Increase budget by 10%
      }

      if (departureDateType === "single_date") {
        if (departureDate) {
          payload.departureDate = departureDate.toISOString();
        }
      } else {
        if (startRange) {
          payload.start_range = startRange.toISOString();
        }
        if (endRange) {
          payload.end_range = endRange.toISOString();
        }
      }

      // Only include returnDate if it has a value
      if (isRoundTrip && returnDate) {
        payload.returnDate = returnDate.toISOString();
      }

      await createAlert(payload);

      // Invalidate and refetch alerts
      await queryClient.invalidateQueries({
        queryKey: ["alerts", user?.email],
      });

      toast({
        title: "Alert set",
        description: `We'll watch flights from ${departure} to ${destination} under ₹${budget.toLocaleString(
          "en-IN"
        )}.`,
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

        {/* Departure Date Type and Price Mode Selection */}
        <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-3 uppercase tracking-wider">
              Departure Date Type
            </label>
            <RadioGroup
              value={departureDateType}
              onValueChange={(value) => {
                setDepartureDateType(value as "single_date" | "date_range");
                setDepartureDate(undefined);
                setStartRange(undefined);
                setEndRange(undefined);
              }}
              className="flex gap-6"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="single_date" id="single_date" />
                <Label
                  htmlFor="single_date"
                  className="text-sm font-normal cursor-pointer"
                >
                  Single Date
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="date_range" id="date_range" />
                <Label
                  htmlFor="date_range"
                  className="text-sm font-normal cursor-pointer"
                >
                  Date Range
                </Label>
              </div>
            </RadioGroup>
          </div>
          {/* Price Mode - Desktop: shown here, Mobile: hidden */}
          <div className="hidden md:block">
            <label className="block text-xs font-medium text-muted-foreground mb-3 uppercase tracking-wider">
              Price Mode
            </label>
            <RadioGroup
              value={priceMode}
              onValueChange={(value) =>
                setPriceMode(value as "cheapest" | "budget")
              }
              className="flex gap-6"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="cheapest" id="cheapest" />
                <Label
                  htmlFor="cheapest"
                  className="text-sm font-normal cursor-pointer"
                >
                  Cheapest
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="budget" id="budget" />
                <Label
                  htmlFor="budget"
                  className="text-sm font-normal cursor-pointer"
                >
                  Budget
                </Label>
              </div>
            </RadioGroup>
          </div>
        </div>

        {/* Date and Budget */}
        <div
          className={`grid grid-cols-1 gap-6 mb-8 ${
            isRoundTrip ? "md:grid-cols-3" : "md:grid-cols-2"
          }`}
        >
          {departureDateType === "single_date" ? (
            <DatePicker
              label="Departure Date"
              date={departureDate}
              onDateChange={setDepartureDate}
            />
          ) : (
            <DateRangePicker
              label="Departure Date Range"
              startDate={startRange}
              endDate={endRange}
              onStartDateChange={setStartRange}
              onEndDateChange={setEndRange}
            />
          )}
          {isRoundTrip && (
            <DatePicker
              label="Return Date"
              date={returnDate}
              onDateChange={setReturnDate}
              minDate={
                departureDateType === "single_date" ? departureDate : endRange
              }
            />
          )}
          {/* Budget Slider - Desktop: shown in grid, Mobile: hidden */}
          {priceMode === "budget" && (
            <div className="hidden md:block">
              <BudgetSlider value={budget} onChange={setBudget} />
            </div>
          )}
        </div>

        {/* Price Mode - Mobile: shown below calendar, Desktop: hidden */}
        <div className="mb-6 md:hidden">
          <label className="block text-xs font-medium text-muted-foreground mb-3 uppercase tracking-wider">
            Price Mode
          </label>
          <RadioGroup
            value={priceMode}
            onValueChange={(value) =>
              setPriceMode(value as "cheapest" | "budget")
            }
            className="flex gap-6"
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="cheapest" id="cheapest_mobile" />
              <Label
                htmlFor="cheapest_mobile"
                className="text-sm font-normal cursor-pointer"
              >
                Cheapest
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="budget" id="budget_mobile" />
              <Label
                htmlFor="budget_mobile"
                className="text-sm font-normal cursor-pointer"
              >
                Budget
              </Label>
            </div>
          </RadioGroup>
        </div>

        {/* Budget Slider - Mobile: shown below price mode, Desktop: hidden */}
        {priceMode === "budget" && (
          <div className="mb-6 md:hidden">
            <BudgetSlider value={budget} onChange={setBudget} />
          </div>
        )}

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
