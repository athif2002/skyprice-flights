import { useState } from "react";
import { format } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface DatePickerProps {
  label: string;
  date: Date | undefined;
  onDateChange: (date: Date | undefined) => void;
  minDate?: Date;
}

export function DatePicker({ label, date, onDateChange, minDate }: DatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);

  const disabledDays = (day: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (day < today) return true;
    if (minDate && day < minDate) return true;
    
    return false;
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
              !date && "text-muted-foreground"
            )}
          >
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/20 text-primary">
                <CalendarIcon className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                {date ? (
                  <>
                    <span className="text-base font-medium text-foreground">
                      {format(date, "MMM d, yyyy")}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {format(date, "EEEE")}
                    </span>
                  </>
                ) : (
                  <span className="text-base">Select date</span>
                )}
              </div>
            </div>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0 border-border bg-popover" align="start">
          <Calendar
            mode="single"
            selected={date}
            onSelect={(newDate) => {
              onDateChange(newDate);
              setIsOpen(false);
            }}
            disabled={disabledDays}
            initialFocus
            className="p-3 pointer-events-auto"
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}
