"use client";

import { useState } from "react";
import { ExternalLink, Trash2, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import type { Bookmark } from "@/types/bookmark";

interface BookmarkCardProps {
  bookmark: Bookmark;
  onDelete: (id: string) => Promise<void>;
  index: number;
}

export function BookmarkCard({ bookmark, onDelete, index }: BookmarkCardProps) {
  const [deleting, setDeleting] = useState(false);
  const [hovered, setHovered] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await onDelete(bookmark.id);
    } catch {
      setDeleting(false);
    }
  };

  const hostname = (() => {
    try {
      return new URL(bookmark.url).hostname.replace("www.", "");
    } catch {
      return bookmark.url;
    }
  })();

  const timeAgo = (() => {
    const diff = Date.now() - new Date(bookmark.created_at).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return "just now";
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  })();

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95, y: -8 }}
      transition={{
        delay: index * 0.04,
        duration: 0.35,
        ease: [0.22, 1, 0.36, 1],
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`group relative flex items-center justify-between gap-4 rounded-xl p-4 transition-all duration-300 glass ${
        hovered ? "glow-card gradient-border" : ""
      }`}
    >
      {/* Favicon placeholder */}
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
        <img
          src={`https://www.google.com/s2/favicons?domain=${hostname}&sz=32`}
          alt=""
          className="h-4 w-4"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = "none";
          }}
        />
      </div>

      <div className="min-w-0 flex-1">
        <a
          href={bookmark.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group/link flex items-center gap-2 text-sm font-medium text-foreground transition-colors duration-200 hover:text-primary"
        >
          <span className="truncate">{bookmark.title}</span>
          <ExternalLink className="h-3 w-3 shrink-0 text-muted-foreground/50 transition-all duration-200 group-hover/link:text-primary" />
        </a>
        <div className="mt-1 flex items-center gap-2">
          <p className="truncate font-mono text-[11px] text-muted-foreground">
            {hostname}
          </p>
          <span className="h-0.5 w-0.5 rounded-full bg-muted-foreground/50" />
          <span className="text-[10px] text-muted-foreground/70">
            {timeAgo}
          </span>
        </div>
      </div>

      <Button
        variant="ghost"
        size="icon"
        onClick={handleDelete}
        disabled={deleting}
        className="h-8 w-8 shrink-0 rounded-lg text-muted-foreground/30 opacity-0 transition-all duration-200 hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100"
      >
        {deleting ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Trash2 className="h-3.5 w-3.5" />
        )}
      </Button>
    </motion.div>
  );
}
