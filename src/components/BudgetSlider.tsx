import { DollarSign } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

interface BudgetSliderProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
}

export function BudgetSlider({ value, onChange, min = 50, max = 2000 }: BudgetSliderProps) {
  const percentage = ((value - min) / (max - min)) * 100;

  return (
    <div className="w-full">
      <label className="block text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">
        Maximum Budget
      </label>
      <div className="rounded-xl border border-border bg-secondary/30 px-4 py-4 hover:border-muted-foreground/50 transition-all duration-300">
        <div className="flex items-center gap-4 mb-4">
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-accent/20 text-accent">
            <DollarSign className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-bold text-foreground">${value}</span>
              <span className="text-sm text-muted-foreground">USD</span>
            </div>
          </div>
        </div>
        
        <div className="relative">
          <div className="absolute inset-0 h-2 rounded-full bg-secondary" />
          <div 
            className="absolute h-2 rounded-full bg-gradient-to-r from-primary to-accent transition-all duration-200"
            style={{ width: `${percentage}%` }}
          />
          <Slider
            value={[value]}
            onValueChange={(values) => onChange(values[0])}
            min={min}
            max={max}
            step={10}
            className="relative z-10"
          />
        </div>
        
        <div className="flex justify-between mt-2 text-xs text-muted-foreground">
          <span>${min}</span>
          <span>${max}+</span>
        </div>
      </div>
    </div>
  );
}
