import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Activity,
  CreditCard,
  LayoutDashboard,
  LogOut,
  PiggyBank,
  Wifi,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { AddRecharge } from "./components/AddRecharge";
import { Dashboard } from "./components/Dashboard";
import { LogUsage } from "./components/LogUsage";
import { LoginScreen } from "./components/LoginScreen";
import { SavingsHistory } from "./components/SavingsHistory";
import { useInternetIdentity } from "./hooks/useInternetIdentity";

type TabValue = "dashboard" | "usage" | "recharge" | "savings";

export default function App() {
  const { identity, clear, isInitializing } = useInternetIdentity();
  const [activeTab, setActiveTab] = useState<TabValue>("dashboard");

  if (isInitializing) {
    return (
      <div className="min-h-screen mesh-bg flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-4"
        >
          <div className="w-16 h-16 rounded-2xl gradient-saffron flex items-center justify-center shadow-lg">
            <Wifi className="text-white" size={28} />
          </div>
          <div className="flex gap-1.5">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className="w-2 h-2 rounded-full bg-primary"
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{
                  duration: 1.2,
                  repeat: Number.POSITIVE_INFINITY,
                  delay: i * 0.2,
                }}
              />
            ))}
          </div>
          <p className="text-sm text-muted-foreground font-medium">
            Loading DataBachat...
          </p>
        </motion.div>
      </div>
    );
  }

  if (!identity) {
    return (
      <>
        <LoginScreen />
        <Toaster position="top-center" />
      </>
    );
  }

  const tabs = [
    { value: "dashboard" as TabValue, label: "Home", icon: LayoutDashboard },
    { value: "usage" as TabValue, label: "Log", icon: Activity },
    { value: "recharge" as TabValue, label: "Plan", icon: CreditCard },
    { value: "savings" as TabValue, label: "Savings", icon: PiggyBank },
  ];

  return (
    <div className="min-h-screen mesh-bg flex flex-col max-w-md mx-auto relative">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-card/90 backdrop-blur-md border-b border-border shadow-xs">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg gradient-saffron flex items-center justify-center">
              <Wifi className="text-white" size={15} />
            </div>
            <div>
              <h1 className="text-base font-display font-bold text-foreground leading-none">
                DataBachat
              </h1>
              <p className="text-xs text-muted-foreground leading-none mt-0.5">
                डेटा बचाओ, स्मार्ट बनो
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={clear}
            className="w-8 h-8 text-muted-foreground hover:text-destructive"
            title="Logout"
          >
            <LogOut size={16} />
          </Button>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 pb-20">
        <Tabs
          value={activeTab}
          onValueChange={(v) => setActiveTab(v as TabValue)}
          className="h-full"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <TabsContent
                value="dashboard"
                className="mt-0 focus-visible:outline-none"
              >
                <Dashboard onLogUsage={() => setActiveTab("usage")} />
              </TabsContent>
              <TabsContent
                value="usage"
                className="mt-0 focus-visible:outline-none"
              >
                <LogUsage />
              </TabsContent>
              <TabsContent
                value="recharge"
                className="mt-0 focus-visible:outline-none"
              >
                <AddRecharge />
              </TabsContent>
              <TabsContent
                value="savings"
                className="mt-0 focus-visible:outline-none"
              >
                <SavingsHistory />
              </TabsContent>
            </motion.div>
          </AnimatePresence>

          {/* Bottom Navigation */}
          <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-20">
            <TabsList className="w-full h-16 rounded-none rounded-t-2xl bg-card/95 backdrop-blur-md border-t border-border shadow-lg grid grid-cols-4 p-1 gap-0">
              {tabs.map(({ value, label, icon: Icon }) => (
                <TabsTrigger
                  key={value}
                  value={value}
                  className="flex flex-col gap-0.5 h-full data-[state=active]:bg-primary/10 data-[state=active]:text-primary rounded-xl transition-all"
                  data-ocid="nav.tab"
                >
                  <Icon size={18} />
                  <span className="text-[10px] font-semibold">{label}</span>
                </TabsTrigger>
              ))}
            </TabsList>
          </nav>
        </Tabs>
      </main>

      {/* Footer (inside main, above nav) */}
      <footer className="px-4 py-3 pb-20 text-center">
        <p className="text-[11px] text-muted-foreground">
          © {new Date().getFullYear()}. Built with ❤️ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-foreground transition-colors"
          >
            caffeine.ai
          </a>
        </p>
      </footer>

      <Toaster position="top-center" />
    </div>
  );
}
