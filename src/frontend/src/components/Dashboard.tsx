import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertCircle,
  Calendar,
  Database,
  TrendingUp,
  Wifi,
  Zap,
} from "lucide-react";
import { type Variants, motion } from "motion/react";
import { useDashboard } from "../hooks/useQueries";
import { daysRemaining, formatDataBigInt, formatTime } from "../utils/format";
import { DataRing } from "./DataRing";

interface DashboardProps {
  onLogUsage: () => void;
}

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.1,
      duration: 0.5,
      ease: [0.25, 0.1, 0.25, 1] as [number, number, number, number],
    },
  }),
};

export function Dashboard({ onLogUsage }: DashboardProps) {
  const { data: dashboard, isLoading, isError } = useDashboard();

  if (isLoading) {
    return (
      <div className="space-y-4 p-4" data-ocid="dashboard.loading_state">
        <Skeleton className="h-40 rounded-2xl" />
        <Skeleton className="h-32 rounded-2xl" />
        <Skeleton className="h-24 rounded-2xl" />
        <Skeleton className="h-24 rounded-2xl" />
      </div>
    );
  }

  if (isError) {
    return (
      <div
        className="flex flex-col items-center justify-center p-8 text-center"
        data-ocid="dashboard.error_state"
      >
        <AlertCircle className="text-destructive mb-3" size={40} />
        <p className="text-destructive font-semibold">
          Data load करने में error हुई
        </p>
        <p className="text-muted-foreground text-sm mt-1">कृपया refresh करें</p>
      </div>
    );
  }

  const dailyTargetMb = dashboard ? Number(dashboard.dailyTarget) : 0;
  const todaysUsageMb = dashboard ? Number(dashboard.todaysUsage) : 0;
  const savingsMb = dashboard ? Number(dashboard.savingsSoFar) : 0;
  const currentPlan = dashboard?.currentPlan;

  const usagePercent =
    dailyTargetMb > 0
      ? Math.min(100, (todaysUsageMb / dailyTargetMb) * 100)
      : 0;
  const isOverTarget = todaysUsageMb > dailyTargetMb;
  const dailyAllowanceMb = currentPlan
    ? Number(currentPlan.totalDataMb) /
      Math.max(1, daysRemaining(currentPlan.endDate) + 1)
    : 0;

  return (
    <div className="space-y-4 p-4" data-ocid="dashboard.section">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-2"
      >
        <div>
          <h2 className="text-2xl font-display font-bold text-foreground">
            नमस्ते! 👋
          </h2>
          <p className="text-sm text-muted-foreground">आज का data overview</p>
        </div>
        <Button
          onClick={onLogUsage}
          className="gradient-saffron border-0 text-white font-semibold shadow-md hover:opacity-90"
          data-ocid="dashboard.log_button"
        >
          <Zap size={16} className="mr-1" />
          Log करें
        </Button>
      </motion.div>

      {/* Active Plan Card */}
      <motion.div
        custom={0}
        variants={cardVariants}
        initial="hidden"
        animate="visible"
      >
        {currentPlan ? (
          <Card
            className="overflow-hidden border-0 shadow-md"
            data-ocid="dashboard.card"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.25 0.06 260), oklch(0.32 0.08 200))",
            }}
          >
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Wifi className="text-primary" size={16} />
                    <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                      Active Recharge Plan
                    </span>
                  </div>
                  <p className="text-3xl font-display font-bold text-white mb-1">
                    {formatDataBigInt(currentPlan.totalDataMb)}
                  </p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-white/70">
                    <span>
                      <Calendar size={12} className="inline mr-1" />
                      {formatTime(currentPlan.startDate)} -{" "}
                      {formatTime(currentPlan.endDate)}
                    </span>
                  </div>
                </div>
                <div className="text-right ml-4">
                  <div className="text-3xl font-display font-bold text-primary">
                    {daysRemaining(currentPlan.endDate)}
                  </div>
                  <div className="text-xs text-white/60">दिन बचे</div>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card
            className="border-dashed border-2 border-border bg-muted/30"
            data-ocid="dashboard.card"
          >
            <CardContent className="flex flex-col items-center py-6 text-center">
              <Wifi className="text-muted-foreground mb-2" size={32} />
              <p className="font-semibold text-foreground">
                कोई active plan नहीं
              </p>
              <p className="text-sm text-muted-foreground">
                नया recharge plan add करें
              </p>
            </CardContent>
          </Card>
        )}
      </motion.div>

      {/* Daily Target + Usage Ring */}
      <motion.div
        custom={1}
        variants={cardVariants}
        initial="hidden"
        animate="visible"
      >
        <Card className="border shadow-sm" data-ocid="dashboard.card">
          <CardContent className="p-5">
            <div className="flex items-center gap-5">
              <DataRing
                percentage={usagePercent}
                size={110}
                strokeWidth={10}
                color={
                  isOverTarget ? "oklch(0.58 0.22 27)" : "oklch(0.62 0.16 145)"
                }
                bgColor="oklch(0.88 0.015 85)"
                label={`${Math.round(usagePercent)}%`}
                sublabel="आज का"
              />
              <div className="flex-1">
                <h3 className="font-display font-bold text-foreground mb-1">
                  Aaj ka Data
                </h3>
                <div className="space-y-2">
                  <div>
                    <div className="flex justify-between text-xs text-muted-foreground mb-1">
                      <span>Use किया</span>
                      <span
                        className={
                          isOverTarget
                            ? "text-destructive font-semibold"
                            : "text-success font-semibold"
                        }
                      >
                        {formatDataBigInt(BigInt(Math.round(todaysUsageMb)))}
                      </span>
                    </div>
                    <Progress
                      value={usagePercent}
                      className={`h-2 ${isOverTarget ? "[&>div]:bg-destructive" : "[&>div]:bg-success"}`}
                    />
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">
                      Daily Target (75%)
                    </span>
                    <span className="font-semibold text-foreground">
                      {formatDataBigInt(BigInt(Math.round(dailyTargetMb)))}
                    </span>
                  </div>
                  {dailyAllowanceMb > 0 && (
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">
                        Daily Allowance
                      </span>
                      <span className="text-muted-foreground">
                        {formatDataBigInt(BigInt(Math.round(dailyAllowanceMb)))}
                      </span>
                    </div>
                  )}
                </div>
                <Badge
                  variant={isOverTarget ? "destructive" : "secondary"}
                  className={`mt-2 text-xs ${!isOverTarget ? "bg-success/10 text-success border-success/20" : ""}`}
                >
                  {isOverTarget ? "⚠️ Target पार हो गया!" : "✅ Target के अंदर"}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Savings So Far */}
      <motion.div
        custom={2}
        variants={cardVariants}
        initial="hidden"
        animate="visible"
      >
        <Card className="border shadow-sm" data-ocid="dashboard.card">
          <CardContent className="p-5">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl gradient-teal flex items-center justify-center flex-shrink-0">
                <Database className="text-white" size={22} />
              </div>
              <div className="flex-1">
                <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
                  Bachaya Gaya Data
                </p>
                <p className="text-2xl font-display font-bold text-foreground">
                  {formatDataBigInt(BigInt(Math.round(savingsMb)))}
                </p>
                <p className="text-xs text-muted-foreground">
                  सभी recharge cycles में बचाया
                </p>
              </div>
              <TrendingUp className="text-accent" size={24} />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Quick tip */}
      <motion.div
        custom={3}
        variants={cardVariants}
        initial="hidden"
        animate="visible"
      >
        <div className="rounded-xl bg-primary/8 border border-primary/20 p-4 flex gap-3 items-start">
          <span className="text-xl">💡</span>
          <div>
            <p className="text-sm font-semibold text-foreground">
              Daily Target = 75% of allowance
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              हर दिन 75% data use करने से recharge खत्म होने पर extra data बचेगा।
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
