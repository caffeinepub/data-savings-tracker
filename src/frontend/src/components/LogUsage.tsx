import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { AlertCircle, CalendarDays, Loader2, Wifi } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useAllDailyUsage, useLogUsage } from "../hooks/useQueries";
import {
  dateToTime,
  formatDataBigInt,
  formatTime,
  toInputDate,
} from "../utils/format";

export function LogUsage() {
  const [amount, setAmount] = useState("");
  const [unit, setUnit] = useState<"MB" | "GB">("MB");
  const [date, setDate] = useState(toInputDate(new Date()));

  const logMutation = useLogUsage();
  const { data: usageLogs, isLoading, isError } = useAllDailyUsage();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number.parseFloat(amount);
    if (Number.isNaN(num) || num <= 0) {
      toast.error("कृपया valid data amount डालें");
      return;
    }
    const mb = unit === "GB" ? num * 1024 : num;
    const dateParsed = new Date(`${date}T00:00:00`);
    const dateTime = dateToTime(dateParsed);

    try {
      await logMutation.mutateAsync({
        dataUsedMb: BigInt(Math.round(mb)),
        date: dateTime,
      });
      toast.success("Data usage log हो गया! ✅");
      setAmount("");
    } catch {
      toast.error("Log करने में error हुई");
    }
  };

  const sortedLogs = usageLogs
    ? [...usageLogs].sort((a, b) => Number(b.date - a.date))
    : [];

  return (
    <div className="space-y-4 p-4">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h2 className="text-2xl font-display font-bold text-foreground mb-1">
          Usage Log करें
        </h2>
        <p className="text-sm text-muted-foreground">
          आज का data usage enter करें
        </p>
      </motion.div>

      {/* Log Form */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.4 }}
      >
        <Card className="border shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Wifi size={16} className="text-primary" />
              Aaj ka Data Use
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Data Amount + Unit Toggle */}
              <div>
                <Label className="text-sm font-medium mb-2 block">
                  Data Used (कितना data use किया)
                </Label>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    placeholder={unit === "MB" ? "e.g. 500" : "e.g. 0.5"}
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    min="0"
                    step="0.1"
                    className="flex-1 h-11"
                    data-ocid="usage.input"
                    required
                  />
                  <ToggleGroup
                    type="single"
                    value={unit}
                    onValueChange={(v) => v && setUnit(v as "MB" | "GB")}
                    className="border rounded-lg"
                  >
                    <ToggleGroupItem
                      value="MB"
                      className="px-3 font-semibold text-sm"
                    >
                      MB
                    </ToggleGroupItem>
                    <ToggleGroupItem
                      value="GB"
                      className="px-3 font-semibold text-sm"
                    >
                      GB
                    </ToggleGroupItem>
                  </ToggleGroup>
                </div>
              </div>

              {/* Date Picker */}
              <div>
                <Label className="text-sm font-medium mb-2 flex items-center gap-1.5 block">
                  <CalendarDays size={14} />
                  Date
                </Label>
                <Input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="h-11"
                  max={toInputDate(new Date())}
                />
              </div>

              {/* Preview */}
              {amount &&
                !Number.isNaN(Number.parseFloat(amount)) &&
                Number.parseFloat(amount) > 0 && (
                  <div className="rounded-lg bg-secondary p-3 text-sm">
                    <span className="text-muted-foreground">Log होगा: </span>
                    <span className="font-bold text-foreground">
                      {unit === "GB"
                        ? `${Number.parseFloat(amount)} GB (${Math.round(Number.parseFloat(amount) * 1024)} MB)`
                        : `${Number.parseFloat(amount)} MB`}
                    </span>
                  </div>
                )}

              <Button
                type="submit"
                className="w-full h-11 font-semibold gradient-saffron border-0 text-white shadow-sm hover:opacity-90"
                disabled={logMutation.isPending || !amount}
                data-ocid="usage.submit_button"
              >
                {logMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Log हो रहा है...
                  </>
                ) : (
                  "Usage Log करें ✓"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>

      {/* Usage History */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.4 }}
      >
        <h3 className="text-base font-display font-semibold text-foreground mb-3">
          Recent Usage History
        </h3>

        {isLoading && (
          <div className="space-y-2" data-ocid="usage.loading_state">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-14 rounded-xl" />
            ))}
          </div>
        )}

        {isError && (
          <div
            className="flex items-center gap-2 text-destructive p-3 rounded-xl bg-destructive/10"
            data-ocid="usage.error_state"
          >
            <AlertCircle size={16} />
            <span className="text-sm">History load करने में error</span>
          </div>
        )}

        {!isLoading && !isError && (
          <div className="space-y-2" data-ocid="usage.list">
            {sortedLogs.length === 0 ? (
              <div
                className="flex flex-col items-center py-10 text-center rounded-xl border-2 border-dashed border-border"
                data-ocid="usage.empty_state"
              >
                <Wifi size={36} className="text-muted-foreground mb-2" />
                <p className="font-medium text-foreground">कोई usage log नहीं</p>
                <p className="text-sm text-muted-foreground">
                  ऊपर form से log करें
                </p>
              </div>
            ) : (
              sortedLogs.slice(0, 10).map((log, index) => (
                <motion.div
                  key={String(log.usageLogId)}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-center justify-between p-3 rounded-xl bg-card border shadow-xs"
                  data-ocid={`usage.item.${index + 1}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center">
                      <Wifi size={14} className="text-accent" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {formatDataBigInt(log.dataUsedMb)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatTime(log.date)}
                      </p>
                    </div>
                  </div>
                  <Badge variant="secondary" className="text-xs font-medium">
                    Log #{String(log.usageLogId)}
                  </Badge>
                </motion.div>
              ))
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
}
