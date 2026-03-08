import { Button } from "@/components/ui/button";
import { Database, Smartphone, TrendingUp, Wifi } from "lucide-react";
import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export function LoginScreen() {
  const { login, isLoggingIn } = useInternetIdentity();

  return (
    <div className="min-h-screen mesh-bg flex flex-col items-center justify-center px-6 py-12">
      {/* Floating icons */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-16 left-8 text-primary/20"
          animate={{ y: [0, -12, 0], rotate: [0, 10, 0] }}
          transition={{
            duration: 4,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
          }}
        >
          <Wifi size={48} />
        </motion.div>
        <motion.div
          className="absolute top-32 right-10 text-accent/20"
          animate={{ y: [0, 14, 0], rotate: [0, -8, 0] }}
          transition={{
            duration: 5,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
            delay: 1,
          }}
        >
          <Database size={40} />
        </motion.div>
        <motion.div
          className="absolute bottom-28 left-12 text-primary/20"
          animate={{ y: [0, -10, 0] }}
          transition={{
            duration: 3.5,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
            delay: 0.5,
          }}
        >
          <TrendingUp size={36} />
        </motion.div>
        <motion.div
          className="absolute bottom-48 right-8 text-accent/20"
          animate={{ y: [0, 12, 0], rotate: [0, 15, 0] }}
          transition={{
            duration: 4.5,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
            delay: 2,
          }}
        >
          <Smartphone size={44} />
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="relative z-10 flex flex-col items-center text-center max-w-sm w-full"
      >
        {/* Logo area */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="w-20 h-20 rounded-2xl gradient-saffron flex items-center justify-center mb-6 shadow-lg"
        >
          <Wifi className="text-white" size={36} />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-4xl font-display font-bold text-foreground mb-2"
        >
          DataBachat
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-muted-foreground text-base mb-2"
        >
          डेटा बचाओ, स्मार्ट बनो
        </motion.p>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-sm text-muted-foreground mb-10"
        >
          अपना mobile data track करें और recharge खत्म होने पर बचाया हुआ data इस्तेमाल
          करें।
        </motion.p>

        {/* Feature pills */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="flex flex-wrap gap-2 justify-center mb-10"
        >
          {[
            "75% Daily Target",
            "Usage Tracking",
            "Data Savings",
            "Recharge Plans",
          ].map((feat) => (
            <span
              key={feat}
              className="text-xs px-3 py-1.5 rounded-full bg-secondary text-secondary-foreground font-medium"
            >
              {feat}
            </span>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.7 }}
          className="w-full"
        >
          <Button
            className="w-full h-12 text-base font-semibold gradient-saffron border-0 text-white shadow-lg hover:opacity-90 transition-opacity"
            onClick={login}
            disabled={isLoggingIn}
            data-ocid="login.primary_button"
          >
            {isLoggingIn ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                Login हो रहे हैं...
              </span>
            ) : (
              "Login करें / Sign In"
            )}
          </Button>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="text-xs text-muted-foreground mt-4"
        >
          Internet Identity से secure login
        </motion.p>
      </motion.div>
    </div>
  );
}
