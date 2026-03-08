import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertCircle,
  Database,
  Loader2,
  TrendingUp,
  Trophy,
} from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import {
  useAllSavedData,
  useRecordSavings,
  useTotalSaved,
} from "../hooks/useQueries";
import { formatDataBigInt, formatTime } from "../utils/format";

export function SavingsHistory() {
  const { data: savedRecords, isLoading, isError } = useAllSavedData();
  const { data: totalSaved, isLoading: totalLoading } = useTotalSaved();
  const recordMutation = useRecordSavings();

  const handleRecordSavings = async () => {
    try {
      await recordMutation.mutateAsync();
      toast.success("Savings record हो गई! 🎉");
    } catch {
      toast.error("Savings record करने में error हुई");
    }
  };

  const sortedRecords = savedRecords
    ? [...savedRecords].sort((a, b) => Number(b.savingsDate - a.savingsDate))
    : [];

  return (
    <div className="space-y-4 p-4">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h2 className="text-2xl font-display font-bold text-foreground mb-1">
          Bachaya Gaya Data
        </h2>
        <p className="text-sm text-muted-foreground">
          सभी recharge cycles की savings
        </p>
      </motion.div>

      {/* Total Saved Hero */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.4 }}
      >
        <Card
          className="overflow-hidden border-0 shadow-md"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.52 0.12 195), oklch(0.38 0.14 200))",
          }}
        >
          <CardContent className="p-5">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center">
                <Trophy className="text-yellow-300" size={28} />
              </div>
              <div>
                <p className="text-xs text-white/60 uppercase tracking-wider font-medium mb-1">
                  Kul Bachaya Gaya Data
                </p>
                {totalLoading ? (
                  <Skeleton className="h-8 w-24 bg-white/20" />
                ) : (
                  <p className="text-3xl font-display font-bold text-white">
                    {totalSaved !== undefined
                      ? formatDataBigInt(totalSaved)
                      : "0 MB"}
                  </p>
                )}
                <p className="text-xs text-white/60 mt-0.5">
                  75% target se bacha hua data
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Record Savings Button */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.4 }}
      >
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              variant="outline"
              className="w-full h-11 font-semibold border-2 border-accent text-accent hover:bg-accent hover:text-white transition-colors"
              disabled={recordMutation.isPending}
              data-ocid="savings.record_button"
            >
              {recordMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Record हो रहा है...
                </>
              ) : (
                <>
                  <Database className="mr-2" size={16} />
                  Current Plan की Savings Record करें
                </>
              )}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent data-ocid="savings.dialog">
            <AlertDialogHeader>
              <AlertDialogTitle className="font-display">
                Savings Record करें?
              </AlertDialogTitle>
              <AlertDialogDescription>
                Current active recharge plan की savings को record किया जाएगा। यह
                action current plan cycle को complete मानेगा।
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel data-ocid="savings.cancel_button">
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={handleRecordSavings}
                className="gradient-teal border-0 text-white"
                data-ocid="savings.confirm_button"
              >
                हाँ, Record करें
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </motion.div>

      {/* Savings List */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.4 }}
      >
        <h3 className="text-base font-display font-semibold text-foreground mb-3">
          Savings History
        </h3>

        {isLoading && (
          <div className="space-y-2" data-ocid="savings.loading_state">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-20 rounded-xl" />
            ))}
          </div>
        )}

        {isError && (
          <div
            className="flex items-center gap-2 text-destructive p-3 rounded-xl bg-destructive/10"
            data-ocid="savings.error_state"
          >
            <AlertCircle size={16} />
            <span className="text-sm">History load करने में error</span>
          </div>
        )}

        {!isLoading && !isError && (
          <div className="space-y-2" data-ocid="savings.list">
            {sortedRecords.length === 0 ? (
              <div
                className="flex flex-col items-center py-10 text-center rounded-xl border-2 border-dashed border-border"
                data-ocid="savings.empty_state"
              >
                <Database size={36} className="text-muted-foreground mb-2" />
                <p className="font-medium text-foreground">
                  अभी तक कोई savings नहीं
                </p>
                <p className="text-sm text-muted-foreground">
                  Daily target 75% रखें और recharge पूरा होने पर savings record करें
                </p>
              </div>
            ) : (
              sortedRecords.map((record, idx) => (
                <motion.div
                  key={String(record.savingsId)}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="p-4 rounded-xl bg-card border shadow-xs"
                  data-ocid={`savings.item.${idx + 1}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
                        <TrendingUp size={18} className="text-accent" />
                      </div>
                      <div>
                        <p className="font-display font-bold text-foreground text-lg">
                          {formatDataBigInt(record.dataSavedMb)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatTime(record.savingsDate)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge
                        variant="secondary"
                        className="text-xs bg-accent/10 text-accent border-accent/20"
                      >
                        बचाया! ✓
                      </Badge>
                      <p className="text-xs text-muted-foreground mt-1">
                        Plan #{String(record.planId)}
                      </p>
                    </div>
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
