"use client";

import { LogOut } from "lucide-react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import type { User } from "@supabase/supabase-js";

interface AppHeaderProps {
  user: User;
  onSignOut: () => Promise<void>;
}

export function AppHeader({ user, onSignOut }: AppHeaderProps) {
  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="sticky top-0 z-50 border-b border-border/50 glass-strong"
    >
      <div className="mx-auto flex max-w-2xl items-center justify-between px-6 py-4">
        <div className="flex items-center gap-3">
          <Image
            src="/logo.png"
            alt="Markd logo"
            width={36}
            height={36}
            className="rounded-lg"
          />
          <span className="font-display text-xl font-bold tracking-tight text-foreground">
            markd<span className="gradient-text">.</span>
          </span>
        </div>

        <div className="flex items-center gap-4">
          <span className="hidden max-w-[180px] truncate text-xs text-muted-foreground sm:block">
            {user.email}
          </span>

          <Button
            variant="ghost"
            size="icon"
            onClick={onSignOut}
            className="h-8 w-8 text-muted-foreground transition-colors hover:text-foreground"
          >
            <LogOut className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </motion.header>
  );
}
