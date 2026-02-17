"use client";

import { Loader2, BookmarkX } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { BookmarkCard } from "@/components/BookmarkCard";
import type { Bookmark } from "@/types/bookmark";

interface BookmarkListProps {
  bookmarks: Bookmark[];
  loading: boolean;
  error: string | null;
  onDelete: (id: string) => Promise<void>;
}

export function BookmarkList({
  bookmarks,
  loading,
  error,
  onDelete,
}: BookmarkListProps) {
  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center py-20 text-muted-foreground"
      >
        <div className="relative">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
          <div className="absolute -inset-4 rounded-full bg-primary/5 blur-xl" />
        </div>
        <p className="mt-4 text-xs tracking-wide">Loading your bookmarks…</p>
      </motion.div>
    );
  }

  if (error) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center rounded-2xl py-16 glass"
      >
        <p className="text-sm font-medium text-destructive">
          Something went wrong
        </p>
        <p className="mt-2 text-xs text-muted-foreground">{error}</p>
      </motion.div>
    );
  }

  if (bookmarks.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="flex flex-col items-center justify-center rounded-2xl py-20 glass"
      >
        <div className="relative mb-4">
          <BookmarkX className="h-10 w-10 text-muted-foreground/30" />
          <div className="absolute -inset-4 rounded-full bg-muted/30 blur-xl" />
        </div>
        <p className="text-sm font-medium text-muted-foreground/60">
          No bookmarks yet
        </p>
        <p className="mt-1.5 text-xs text-muted-foreground/40">
          Add your first bookmark to get started
        </p>
      </motion.div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="mb-2 flex items-center justify-between px-1">
        <span className="text-[10px] uppercase tracking-widest text-muted-foreground/40">
          {bookmarks.length} bookmark{bookmarks.length !== 1 ? "s" : ""}
        </span>
      </div>
      <AnimatePresence mode="popLayout">
        {bookmarks.map((bookmark, i) => (
          <BookmarkCard
            key={bookmark.id}
            bookmark={bookmark}
            onDelete={onDelete}
            index={i}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
