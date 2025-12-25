import { useState } from "react";
import { IndianRupee } from "lucide-react";
import { Slider } from "@/components/ui/slider";

interface BudgetSliderProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
}

export function BudgetSlider({ value, onChange, min = 1000, max = 200000 }: BudgetSliderProps) {
  const [inputValue, setInputValue] = useState(value.toString());
  const percentage = ((value - min) / (max - min)) * 100;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/[^0-9]/g, "");
    setInputValue(val);
  };

  const handleInputBlur = () => {
    let numValue = parseInt(inputValue) || min;
    numValue = Math.max(min, Math.min(max, numValue));
    setInputValue(numValue.toString());
    onChange(numValue);
  };

  const handleSliderChange = (values: number[]) => {
    onChange(values[0]);
    setInputValue(values[0].toString());
  };

  return (
    <div className="w-full">
      <label className="block text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">
        Maximum Budget
      </label>
      <div className="rounded-xl border border-border bg-secondary/30 px-4 py-4 hover:border-muted-foreground/50 transition-all duration-300">
        <div className="flex items-center gap-4 mb-4">
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-accent/20 text-accent">
            <IndianRupee className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-bold text-foreground">₹</span>
              <input
                type="text"
                value={inputValue}
                onChange={handleInputChange}
                onBlur={handleInputBlur}
                onKeyDown={(e) => e.key === "Enter" && handleInputBlur()}
                className="bg-transparent text-3xl font-bold text-foreground w-32 focus:outline-none focus:ring-2 focus:ring-primary/50 rounded px-1"
              />
              <span className="text-sm text-muted-foreground">INR</span>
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
            onValueChange={handleSliderChange}
            min={min}
            max={max}
            step={1000}
            className="relative z-10"
          />
        </div>
        
        <div className="flex justify-between mt-2 text-xs text-muted-foreground">
          <span>₹{min.toLocaleString("en-IN")}</span>
          <span>₹{max.toLocaleString("en-IN")}+</span>
        </div>
      </div>
    </div>
  );
}
