import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchAlerts, deleteAlert, updateAlert, Alert, UpdateAlertPayload } from "@/lib/alerts";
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
import { BudgetSlider } from "./BudgetSlider";
import { TripTypeToggle } from "./TripTypeToggle";
import { toast } from "@/hooks/use-toast";
import { Edit, Trash2 } from "lucide-react";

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
  const [editDepartureDate, setEditDepartureDate] = useState<Date | undefined>();
  const [editReturnDate, setEditReturnDate] = useState<Date | undefined>();
  const [editBudget, setEditBudget] = useState(500);
  const [editRoundTrip, setEditRoundTrip] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data, isLoading, isError, error } = useQuery<Alert[]>({
    queryKey: ["alerts", email],
    queryFn: () => fetchAlerts(email),
    enabled: Boolean(email) && Boolean(apiBaseUrl),
    retry: false,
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
    mutationFn: ({ alertId, payload }: { alertId: string; payload: UpdateAlertPayload }) =>
      updateAlert(alertId, payload),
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
    setEditDepartureDate(alert.departureDate ? new Date(alert.departureDate) : undefined);
    setEditReturnDate(alert.returnDate ? new Date(alert.returnDate) : undefined);
    setEditBudget(alert.budget);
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

    if (!editDeparture || !editDestination || !editDepartureDate) {
      toast({
        title: "Missing information",
        description: "Please fill in all required fields.",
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
        from: editDeparture,
        to: editDestination,
        departureDate: editDepartureDate?.toISOString(),
        returnDate: editRoundTrip ? editReturnDate?.toISOString() ?? null : null,
        budget: editBudget,
        roundTrip: editRoundTrip,
      };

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
          <h2 className="text-2xl font-semibold text-foreground">Your alerts</h2>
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
              The alerts API is not configured. Please set VITE_API_BASE_URL in your environment variables.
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
          {data.map((alert) => (
            <Card
              key={alert._id ?? `${alert.from}-${alert.to}-${alert.createdAt}`}
              className="glass"
            >
              <CardHeader>
                <CardTitle className="text-base">
                  {alert.from} → {alert.to}
                </CardTitle>
                <CardDescription>
                  Budget up to ${alert.budget} •{" "}
                  {alert.roundTrip ? "Round trip" : "One way"}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0 text-xs text-muted-foreground space-y-1">
                {alert.departureDate && (
                  <div>
                    Depart: {new Date(alert.departureDate).toLocaleDateString()}
                  </div>
                )}
                {alert.returnDate && (
                  <div>
                    Return: {new Date(alert.returnDate).toLocaleDateString()}
                  </div>
                )}
                <div>Created: {new Date(alert.createdAt).toLocaleString()}</div>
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
          ))}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Alert</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the alert from {alertToDelete?.from} to {alertToDelete?.to}? 
              This action cannot be undone.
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
              <TripTypeToggle isRoundTrip={editRoundTrip} onChange={setEditRoundTrip} />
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

            <div className={`grid grid-cols-1 gap-4 ${editRoundTrip ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
              <DatePicker
                label="Departure Date"
                date={editDepartureDate}
                onDateChange={setEditDepartureDate}
              />
              {editRoundTrip && (
                <DatePicker
                  label="Return Date"
                  date={editReturnDate}
                  onDateChange={setEditReturnDate}
                  minDate={editDepartureDate}
                />
              )}
              <BudgetSlider value={editBudget} onChange={setEditBudget} />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setEditDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleEditSubmit}
              disabled={isSubmitting}
            >
              {isSubmitting ? "Updating..." : "Update Alert"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
