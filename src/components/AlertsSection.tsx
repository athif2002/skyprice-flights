import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchAlerts,
  deleteAlert,
  updateAlert,
  Alert,
  UpdateAlertPayload,
} from "@/lib/alerts";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AirportInput } from "./AirportInput";
import { DatePicker } from "./DatePicker";
import { DateRangePicker } from "./DateRangePicker";
import { BudgetSlider } from "./BudgetSlider";
import { TripTypeToggle } from "./TripTypeToggle";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { Edit, Trash2 } from "lucide-react";
import { extractIataCode, formatDateOnly } from "@/lib/utils";

export function AlertsSection() {
  const { user } = useAuth();
  const email = user?.email ?? "";
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;
  const queryClient = useQueryClient();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [alertToDelete, setAlertToDelete] = useState<Alert | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [alertToEdit, setAlertToEdit] = useState<Alert | null>(null);

  // Edit form state
  const [editDeparture, setEditDeparture] = useState("");
  const [editDestination, setEditDestination] = useState("");
  const [editDepartureDateType, setEditDepartureDateType] = useState<
    "single_date" | "date_range"
  >("single_date");
  const [editDepartureDate, setEditDepartureDate] = useState<
    Date | undefined
  >();
  const [editStartRange, setEditStartRange] = useState<Date | undefined>();
  const [editEndRange, setEditEndRange] = useState<Date | undefined>();
  const [editReturnDate, setEditReturnDate] = useState<Date | undefined>();
  const [editPriceMode, setEditPriceMode] = useState<"cheapest" | "budget">(
    "budget"
  );
  const [editBudget, setEditBudget] = useState(50000);
  const [editRoundTrip, setEditRoundTrip] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data, isLoading, isError, error } = useQuery<Alert[]>({
    queryKey: ["alerts", email],
    queryFn: () => {
      console.log("Fetching alerts for email:", email);
      return fetchAlerts(email);
    },
    enabled: Boolean(email) && Boolean(apiBaseUrl),
    retry: 2, // Retry up to 2 times on errors
    staleTime: 5 * 60 * 1000, // Consider data fresh for 5 minutes
    gcTime: 10 * 60 * 1000, // Keep cached data for 10 minutes (formerly cacheTime)
    // Use cached data as placeholder when refetching
    placeholderData: (previousData) => previousData,
  });

  // Debug logging
  console.log("AlertsSection state:", {
    isLoading,
    isError,
    dataLength: data?.length,
    data,
    error,
  });

  const deleteMutation = useMutation({
    mutationFn: (alertId: string) => deleteAlert(alertId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["alerts", email] });
      toast({
        title: "Alert deleted",
        description: "Your alert has been successfully deleted.",
      });
      setDeleteDialogOpen(false);
      setAlertToDelete(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to delete alert",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({
      alertId,
      payload,
    }: {
      alertId: string;
      payload: UpdateAlertPayload;
    }) => updateAlert(alertId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["alerts", email] });
      toast({
        title: "Alert updated",
        description: "Your alert has been successfully updated.",
      });
      setEditDialogOpen(false);
      setAlertToEdit(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to update alert",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleDeleteClick = (alert: Alert) => {
    if (!alert._id) {
      toast({
        title: "Cannot delete alert",
        description: "Alert ID is missing.",
        variant: "destructive",
      });
      return;
    }
    setAlertToDelete(alert);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (alertToDelete?._id) {
      deleteMutation.mutate(alertToDelete._id);
    }
  };

  const handleEditClick = (alert: Alert) => {
    setAlertToEdit(alert);
    setEditDeparture(alert.from);
    setEditDestination(alert.to);

    // Set date type based on alert data
    if (
      alert.alert_type === "date_range" &&
      alert.start_range &&
      alert.end_range
    ) {
      setEditDepartureDateType("date_range");
      setEditStartRange(new Date(alert.start_range));
      setEditEndRange(new Date(alert.end_range));
      setEditDepartureDate(undefined);
    } else {
      setEditDepartureDateType("single_date");
      setEditDepartureDate(
        alert.departureDate ? new Date(alert.departureDate) : undefined
      );
      setEditStartRange(undefined);
      setEditEndRange(undefined);
    }

    setEditReturnDate(
      alert.returnDate ? new Date(alert.returnDate) : undefined
    );
    setEditPriceMode(alert.price_mode || "budget");
    setEditBudget(alert.budget || 50000); // Default if budget is missing
    setEditRoundTrip(alert.roundTrip);
    setEditDialogOpen(true);
  };

  const handleEditSubmit = async () => {
    if (!alertToEdit?._id) {
      toast({
        title: "Cannot update alert",
        description: "Alert ID is missing.",
        variant: "destructive",
      });
      return;
    }

    if (!editDeparture || !editDestination) {
      toast({
        title: "Missing information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    if (editDepartureDateType === "single_date" && !editDepartureDate) {
      toast({
        title: "Missing departure date",
        description: "Please select a departure date.",
        variant: "destructive",
      });
      return;
    }

    if (
      editDepartureDateType === "date_range" &&
      (!editStartRange || !editEndRange)
    ) {
      toast({
        title: "Missing date range",
        description: "Please select both start and end dates for the range.",
        variant: "destructive",
      });
      return;
    }

    if (editRoundTrip && !editReturnDate) {
      toast({
        title: "Missing return date",
        description: "Please select a return date for round trip flights.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: UpdateAlertPayload = {
        from: extractIataCode(editDeparture),
        to: extractIataCode(editDestination),
        roundTrip: editRoundTrip,
        alert_type: editDepartureDateType,
        price_mode: editPriceMode,
      };

      // Only include budget if price_mode is "budget"
      if (editPriceMode === "budget") {
        payload.budget = Math.round(editBudget * 1.1); // Increase budget by 10%
      }

      if (editDepartureDateType === "single_date") {
        payload.departureDate = formatDateOnly(editDepartureDate);
      } else {
        payload.start_range = formatDateOnly(editStartRange);
        payload.end_range = formatDateOnly(editEndRange);
      }

      // Only include returnDate if it has a value
      if (editRoundTrip && editReturnDate) {
        payload.returnDate = formatDateOnly(editReturnDate);
      }

      updateMutation.mutate({ alertId: alertToEdit._id, payload });
    } catch (error) {
      // Error is handled by mutation onError
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!email) {
    return null;
  }

  if (!apiBaseUrl) {
    return (
      <section className="relative z-10 max-w-5xl mx-auto px-6 pb-16">
        <div className="mb-6">
          <h2 className="text-2xl font-semibold text-foreground">
            Your alerts
          </h2>
          <p className="text-sm text-muted-foreground">
            View the price alerts you&apos;ve set for upcoming trips.
          </p>
        </div>
        <Card className="glass border-destructive/40">
          <CardHeader>
            <CardTitle className="text-destructive text-base">
              Configuration Error
            </CardTitle>
            <CardDescription>
              The alerts API is not configured. Please set VITE_API_BASE_URL in
              your environment variables.
            </CardDescription>
          </CardHeader>
        </Card>
      </section>
    );
  }

  return (
    <section className="relative z-10 max-w-5xl mx-auto px-6 pb-16">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-foreground">Your alerts</h2>
        <p className="text-sm text-muted-foreground">
          View the price alerts you&apos;ve set for upcoming trips.
        </p>
      </div>

      {isLoading && (
        <Card className="glass">
          <CardContent className="py-6 text-sm text-muted-foreground">
            Loading your alerts...
          </CardContent>
        </Card>
      )}

      {isError && (
        <Card className="glass border-destructive/40">
          <CardHeader>
            <CardTitle className="text-destructive text-base">
              Could not load alerts
            </CardTitle>
            <CardDescription className="break-words">
              {error instanceof Error
                ? error.message
                : typeof error === "string"
                ? error
                : "Please try again in a moment."}
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      {!isLoading && !isError && (!data || data.length === 0) && (
        <Card className="glass">
          <CardContent className="py-6 text-sm text-muted-foreground">
            You haven&apos;t set any alerts yet. Use the form above to create
            your first alert.
          </CardContent>
        </Card>
      )}

      {!isLoading && !isError && data && data.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {data.map((alert) => {
            // Safety check for invalid alert data
            if (!alert || (!alert.from && !alert.to)) {
              console.warn("Invalid alert data:", alert);
              return null;
            }

            return (
              <Card
                key={
                  alert._id ?? `${alert.from}-${alert.to}-${alert.createdAt}`
                }
                className="glass"
              >
                <CardHeader>
                  <CardTitle className="text-base">
                    {alert.from} → {alert.to}
                  </CardTitle>
                  <CardDescription>
                    {alert.price_mode === "budget" && alert.budget
                      ? `Budget up to ₹${alert.budget.toLocaleString(
                          "en-IN"
                        )} • `
                      : "Cheapest price • "}
                    {alert.roundTrip ? "Round trip" : "One way"}
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-0 text-xs text-muted-foreground space-y-1">
                  {alert.alert_type === "date_range" &&
                  alert.start_range &&
                  alert.end_range ? (
                    <div>
                      Depart Range:{" "}
                      {new Date(alert.start_range).toLocaleDateString()} -{" "}
                      {new Date(alert.end_range).toLocaleDateString()}
                    </div>
                  ) : alert.departureDate ? (
                    <div>
                      Depart:{" "}
                      {new Date(alert.departureDate).toLocaleDateString()}
                    </div>
                  ) : null}
                  {alert.returnDate && (
                    <div>
                      Return: {new Date(alert.returnDate).toLocaleDateString()}
                    </div>
                  )}
                  <div>
                    Created: {new Date(alert.createdAt).toLocaleString()}
                  </div>
                </CardContent>
                <CardFooter className="flex gap-2 pt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEditClick(alert)}
                    className="flex-1"
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    Edit
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDeleteClick(alert)}
                    className="flex-1"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Alert</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the alert from{" "}
              {alertToDelete?.from} to {alertToDelete?.to}? This action cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Alert</DialogTitle>
            <DialogDescription>
              Update your flight alert details below.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <div className="flex items-center justify-end">
              <TripTypeToggle
                isRoundTrip={editRoundTrip}
                onChange={setEditRoundTrip}
              />
            </div>

            <div className="flex flex-col md:flex-row gap-4">
              <AirportInput
                label="From"
                placeholder="Departure city or airport"
                value={editDeparture}
                onChange={setEditDeparture}
                icon="departure"
              />
              <AirportInput
                label="To"
                placeholder="Destination city or airport"
                value={editDestination}
                onChange={setEditDestination}
                icon="arrival"
              />
            </div>

            {/* Departure Date Type and Price Mode Selection */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-3 uppercase tracking-wider">
                  Departure Date Type
                </label>
                <RadioGroup
                  value={editDepartureDateType}
                  onValueChange={(value) => {
                    setEditDepartureDateType(
                      value as "single_date" | "date_range"
                    );
                    setEditDepartureDate(undefined);
                    setEditStartRange(undefined);
                    setEditEndRange(undefined);
                  }}
                  className="flex gap-6"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="single_date" id="edit_single_date" />
                    <Label
                      htmlFor="edit_single_date"
                      className="text-sm font-normal cursor-pointer"
                    >
                      Single Date
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="date_range" id="edit_date_range" />
                    <Label
                      htmlFor="edit_date_range"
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
                  value={editPriceMode}
                  onValueChange={(value) =>
                    setEditPriceMode(value as "cheapest" | "budget")
                  }
                  className="flex gap-6"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="cheapest" id="edit_cheapest" />
                    <Label
                      htmlFor="edit_cheapest"
                      className="text-sm font-normal cursor-pointer"
                    >
                      Cheapest
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="budget" id="edit_budget" />
                    <Label
                      htmlFor="edit_budget"
                      className="text-sm font-normal cursor-pointer"
                    >
                      Budget
                    </Label>
                  </div>
                </RadioGroup>
              </div>
            </div>

            <div
              className={`grid grid-cols-1 gap-4 ${
                editRoundTrip ? "md:grid-cols-3" : "md:grid-cols-2"
              }`}
            >
              {editDepartureDateType === "single_date" ? (
                <DatePicker
                  label="Departure Date"
                  date={editDepartureDate}
                  onDateChange={setEditDepartureDate}
                />
              ) : (
                <DateRangePicker
                  label="Departure Date Range"
                  startDate={editStartRange}
                  endDate={editEndRange}
                  onStartDateChange={setEditStartRange}
                  onEndDateChange={setEditEndRange}
                />
              )}
              {editRoundTrip && (
                <DatePicker
                  label="Return Date"
                  date={editReturnDate}
                  onDateChange={setEditReturnDate}
                  minDate={
                    editDepartureDateType === "single_date"
                      ? editDepartureDate
                      : editEndRange
                  }
                />
              )}
              {/* Budget Slider - Desktop: shown in grid, Mobile: hidden */}
              {editPriceMode === "budget" && (
                <div className="hidden md:block">
                  <BudgetSlider value={editBudget} onChange={setEditBudget} />
                </div>
              )}
            </div>

            {/* Price Mode - Mobile: shown below calendar, Desktop: hidden */}
            <div className="md:hidden">
              <label className="block text-xs font-medium text-muted-foreground mb-3 uppercase tracking-wider">
                Price Mode
              </label>
              <RadioGroup
                value={editPriceMode}
                onValueChange={(value) =>
                  setEditPriceMode(value as "cheapest" | "budget")
                }
                className="flex gap-6"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="cheapest" id="edit_cheapest_mobile" />
                  <Label
                    htmlFor="edit_cheapest_mobile"
                    className="text-sm font-normal cursor-pointer"
                  >
                    Cheapest
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="budget" id="edit_budget_mobile" />
                  <Label
                    htmlFor="edit_budget_mobile"
                    className="text-sm font-normal cursor-pointer"
                  >
                    Budget
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {/* Budget Slider - Mobile: shown below price mode, Desktop: hidden */}
            {editPriceMode === "budget" && (
              <div className="md:hidden">
                <BudgetSlider value={editBudget} onChange={setEditBudget} />
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleEditSubmit} disabled={isSubmitting}>
              {isSubmitting ? "Updating..." : "Update Alert"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
