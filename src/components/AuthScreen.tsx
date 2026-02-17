"use client";

import { Loader2, Zap } from "lucide-react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

interface AuthScreenProps {
  onSignIn: () => Promise<void>;
  loading: boolean;
}

export function AuthScreen({ onSignIn, loading }: AuthScreenProps) {
  const handleSignIn = async () => {
    try {
      await onSignIn();
    } catch (err) {
      console.error("Sign in failed:", err);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-4">
      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-0 gradient-radial-bg" />
      <div className="pointer-events-none absolute inset-0 dot-pattern opacity-30" />

      {/* Floating orb */}
      <motion.div
        className="pointer-events-none absolute top-1/4 left-1/2 h-[500px] w-[500px] -translate-x-1/2 rounded-full"
        style={{
          background:
            "radial-gradient(circle, hsl(38 100% 60% / 0.06) 0%, transparent 70%)",
        }}
        animate={{ scale: [1, 1.1, 1], opacity: [0.5, 0.8, 0.5] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex w-full max-w-md flex-col items-center gap-10 text-center"
      >
        {/* Logo */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-center gap-4"
        >
          <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl glow-strong">
            <Image
              src="/logo.png"
              alt="Markd logo"
              width={64}
              height={64}
              className="rounded-2xl"
            />
            <div className="absolute -inset-1 rounded-2xl bg-primary/20 blur-xl" />
          </div>
          <div>
            <h1 className="font-display text-4xl font-bold tracking-tight text-foreground">
              markd<span className="gradient-text">.</span>
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Premium bookmark vault
            </p>
          </div>
        </motion.div>

        {/* Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="w-full rounded-2xl glass-strong gradient-border p-8"
        >
          <div className="mb-6 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Zap className="h-3 w-3 text-primary" />
            {/* <span>Realtime sync across all devices</span> */}
          </div>

          <Button
            onClick={handleSignIn}
            disabled={loading}
            size="lg"
            className="relative w-full gap-3 overflow-hidden rounded-xl bg-foreground py-6 text-sm font-medium text-background transition-all duration-300 hover:bg-foreground/90 hover:shadow-lg"
          >
            {loading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <svg className="h-5 w-5" viewBox="0 0 24 24">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
            )}
            Continue with Google
            <div className="absolute inset-0 shimmer" />
          </Button>

          <div className="mt-6 flex items-center justify-center gap-4 text-[10px] uppercase tracking-widest text-muted-foreground/50">
            <span>Encrypted</span>
            <span className="h-1 w-1 rounded-full bg-muted-foreground/30" />
            <span>Private</span>
            <span className="h-1 w-1 rounded-full bg-muted-foreground/30" />
            <span>Secure</span>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
