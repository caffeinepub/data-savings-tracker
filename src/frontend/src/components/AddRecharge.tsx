import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  AlertCircle,
  CalendarDays,
  Loader2,
  PlusCircle,
  Wifi,
} from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { useAddRechargePlan, useAllRechargePlans } from "../hooks/useQueries";
import {
  dateToTime,
  daysBetween,
  formatDataBigInt,
  formatTime,
  parseInputDate,
  toInputDate,
} from "../utils/format";

export function AddRecharge() {
  const today = toInputDate(new Date());
  const thirtyDaysLater = toInputDate(
    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  );

  const [totalData, setTotalData] = useState("");
  const [unit, setUnit] = useState<"MB" | "GB">("GB");
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(thirtyDaysLater);

  const addMutation = useAddRechargePlan();
  const { data: plans, isLoading, isError } = useAllRechargePlans();

  const preview = useMemo(() => {
    const num = Number.parseFloat(totalData);
    if (Number.isNaN(num) || num <= 0 || !startDate || !endDate) return null;
    const totalMb = unit === "GB" ? num * 1024 : num;
    const days = daysBetween(
      dateToTime(parseInputDate(startDate)),
      dateToTime(parseInputDate(endDate)),
    );
    const dailyAvgMb = totalMb / days;
    const targetMb = dailyAvgMb * 0.75;
    return { totalMb, days, dailyAvgMb, targetMb };
  }, [totalData, unit, startDate, endDate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!preview) {
      toast.error("कृपया सभी fields भरें");
      return;
    }
    const startTime = dateToTime(parseInputDate(startDate));
    const endTime = dateToTime(parseInputDate(endDate));
    if (endTime <= startTime) {
      toast.error("End date, start date के बाद होनी चाहिए");
      return;
    }

    try {
      await addMutation.mutateAsync({
        totalDataMb: BigInt(Math.round(preview.totalMb)),
        startDate: startTime,
        endDate: endTime,
      });
      toast.success("Recharge plan add हो गया! ✅");
      setTotalData("");
      setStartDate(today);
      setEndDate(thirtyDaysLater);
    } catch {
      toast.error("Plan add करने में error हुई");
    }
  };

  const sortedPlans = plans
    ? [...plans].sort((a, b) => Number(b.startDate - a.startDate))
    : [];

  return (
    <div className="space-y-4 p-4">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h2 className="text-2xl font-display font-bold text-foreground mb-1">
          Recharge Plan
        </h2>
        <p className="text-sm text-muted-foreground">
          नया recharge plan add करें
        </p>
      </motion.div>

      {/* Add Plan Form */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.4 }}
      >
        <Card className="border shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <PlusCircle size={16} className="text-primary" />
              नया Recharge Plan
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Total Data */}
              <div>
                <Label className="text-sm font-medium mb-2 block">
                  Total Data (कुल data)
                </Label>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    placeholder={unit === "GB" ? "e.g. 1.5" : "e.g. 1500"}
                    value={totalData}
                    onChange={(e) => setTotalData(e.target.value)}
                    min="0"
                    step="0.1"
                    className="flex-1 h-11"
                    data-ocid="recharge.input"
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

              {/* Date Range */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-sm font-medium mb-2 flex items-center gap-1.5 block">
                    <CalendarDays size={13} />
                    Start Date
                  </Label>
                  <Input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="h-11"
                    required
                  />
                </div>
                <div>
                  <Label className="text-sm font-medium mb-2 flex items-center gap-1.5 block">
                    <CalendarDays size={13} />
                    End Date
                  </Label>
                  <Input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="h-11"
                    min={startDate}
                    required
                  />
                </div>
              </div>

              {/* Preview Calculation */}
              {preview && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="rounded-xl overflow-hidden"
                  style={{
                    background:
                      "linear-gradient(135deg, oklch(0.25 0.06 260), oklch(0.32 0.08 200))",
                  }}
                >
                  <div className="p-4 space-y-2">
                    <p className="text-xs text-white/60 uppercase tracking-wider font-medium">
                      Plan Preview
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <p className="text-xs text-white/60">Total Data</p>
                        <p className="text-sm font-bold text-white">
                          {preview.totalMb >= 1024
                            ? `${(preview.totalMb / 1024).toFixed(2)} GB`
                            : `${Math.round(preview.totalMb)} MB`}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-white/60">कुल दिन</p>
                        <p className="text-sm font-bold text-white">
                          {preview.days} days
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-white/60">Daily Average</p>
                        <p className="text-sm font-bold text-primary">
                          {preview.dailyAvgMb >= 1024
                            ? `${(preview.dailyAvgMb / 1024).toFixed(2)} GB`
                            : `${Math.round(preview.dailyAvgMb)} MB`}
                          /day
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-white/60">
                          Daily Target (75%)
                        </p>
                        <p className="text-sm font-bold text-green-400">
                          {preview.targetMb >= 1024
                            ? `${(preview.targetMb / 1024).toFixed(2)} GB`
                            : `${Math.round(preview.targetMb)} MB`}
                          /day
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              <Button
                type="submit"
                className="w-full h-11 font-semibold gradient-saffron border-0 text-white shadow-sm hover:opacity-90"
                disabled={addMutation.isPending || !totalData}
                data-ocid="recharge.submit_button"
              >
                {addMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Add हो रहा है...
                  </>
                ) : (
                  "Recharge Plan Add करें +"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>

      {/* Past Plans */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.4 }}
      >
        <h3 className="text-base font-display font-semibold text-foreground mb-3">
          Past Recharge Plans
        </h3>

        {isLoading && (
          <div className="space-y-2" data-ocid="recharge.loading_state">
            {[1, 2].map((i) => (
              <Skeleton key={i} className="h-20 rounded-xl" />
            ))}
          </div>
        )}

        {isError && (
          <div
            className="flex items-center gap-2 text-destructive p-3 rounded-xl bg-destructive/10"
            data-ocid="recharge.error_state"
          >
            <AlertCircle size={16} />
            <span className="text-sm">Plans load करने में error</span>
          </div>
        )}

        {!isLoading && !isError && (
          <div className="space-y-2">
            {sortedPlans.length === 0 ? (
              <div
                className="flex flex-col items-center py-10 text-center rounded-xl border-2 border-dashed border-border"
                data-ocid="recharge.empty_state"
              >
                <Wifi size={36} className="text-muted-foreground mb-2" />
                <p className="font-medium text-foreground">कोई plan नहीं</p>
                <p className="text-sm text-muted-foreground">
                  ऊपर नया plan add करें
                </p>
              </div>
            ) : (
              sortedPlans.map((plan, idx) => (
                <motion.div
                  key={String(plan.planId)}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="p-4 rounded-xl bg-card border shadow-xs"
                  data-ocid={`recharge.item.${idx + 1}`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-display font-bold text-foreground text-lg">
                      {formatDataBigInt(plan.totalDataMb)}
                    </p>
                    <Badge variant="outline" className="text-xs">
                      Plan #{String(plan.planId)}
                    </Badge>
                  </div>
                  <div className="flex gap-4 text-xs text-muted-foreground">
                    <span>📅 {formatTime(plan.startDate)}</span>
                    <span>→ {formatTime(plan.endDate)}</span>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
}
