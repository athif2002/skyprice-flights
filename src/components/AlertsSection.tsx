import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { fetchAlerts, Alert } from "@/lib/alerts";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

export function AlertsSection() {
  const { user } = useAuth();
  const email = user?.email ?? "";

  const { data, isLoading, isError, error } = useQuery<Alert[]>({
    queryKey: ["alerts", email],
    queryFn: () => fetchAlerts(email),
    enabled: Boolean(email),
  });

  if (!email) {
    return null;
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
            <CardDescription>
              {error instanceof Error
                ? error.message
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
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
