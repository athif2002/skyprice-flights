import { useState } from "react";
import { format } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";
import { DateRange } from "react-day-picker";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface DateRangePickerProps {
  label: string;
  startDate: Date | undefined;
  endDate: Date | undefined;
  onStartDateChange: (date: Date | undefined) => void;
  onEndDateChange: (date: Date | undefined) => void;
  minDate?: Date;
}

export function DateRangePicker({
  label,
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  minDate,
}: DateRangePickerProps) {
  const [isOpen, setIsOpen] = useState(false);

  const disabledDays = (day: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (day < today) return true;
    if (minDate && day < minDate) return true;
    
    return false;
  };

  const dateRange: DateRange | undefined = startDate || endDate
    ? {
        from: startDate,
        to: endDate,
      }
    : undefined;

  const handleSelect = (range: DateRange | undefined) => {
    if (range?.from) {
      onStartDateChange(range.from);
    } else {
      onStartDateChange(undefined);
    }
    
    if (range?.to) {
      onEndDateChange(range.to);
    } else {
      onEndDateChange(undefined);
    }
  };

  return (
    <div className="flex-1">
      <label className="block text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">
        {label}
      </label>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            className={cn(
              "w-full h-auto justify-start text-left font-normal rounded-xl border bg-secondary/30 px-4 py-3 hover:bg-secondary/50 transition-all duration-300",
              isOpen
                ? "border-primary ring-2 ring-primary/20 bg-secondary/50"
                : "border-border hover:border-muted-foreground/50",
              !startDate && !endDate && "text-muted-foreground"
            )}
          >
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/20 text-primary">
                <CalendarIcon className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                {startDate && endDate ? (
                  <>
                    <span className="text-base font-medium text-foreground">
                      {format(startDate, "MMM d")} - {format(endDate, "MMM d, yyyy")}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {format(endDate, "EEEE")}
                    </span>
                  </>
                ) : startDate ? (
                  <>
                    <span className="text-base font-medium text-foreground">
                      {format(startDate, "MMM d, yyyy")}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      Select end date
                    </span>
                  </>
                ) : (
                  <span className="text-base">Select date range</span>
                )}
              </div>
            </div>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0 border-border bg-popover" align="start">
          <Calendar
            mode="range"
            selected={dateRange}
            onSelect={handleSelect}
            disabled={disabledDays}
            initialFocus
            numberOfMonths={2}
            className="p-3 pointer-events-auto"
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}

