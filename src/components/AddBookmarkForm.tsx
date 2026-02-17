"use client";

import { useState, useRef } from "react";
import { Plus, Loader2, Link2 } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import type { BookmarkInsert } from "@/types/bookmark";

interface AddBookmarkFormProps {
  onAdd: (bookmark: BookmarkInsert) => Promise<void>;
}

export function AddBookmarkForm({ onAdd }: AddBookmarkFormProps) {
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [focused, setFocused] = useState(false);
  const titleRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !url.trim()) return;

    setSubmitting(true);
    try {
      await onAdd({ title: title.trim(), url: url.trim() });
      setTitle("");
      setUrl("");
      titleRef.current?.focus();
      toast({
        title: "Bookmark saved",
        description: "Your bookmark has been added successfully.",
      });
    } catch (err: any) {
      toast({
        title: "Cannot save bookmark",
        description: err?.message || "Something went wrong.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2, duration: 0.5 }}
    >
      <form
        onSubmit={handleSubmit}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className={`rounded-2xl p-5 transition-all duration-500 glass gradient-border ${
          focused ? "glow-primary" : ""
        }`}
      >
        <div className="mb-3 flex items-center gap-2 text-xs text-muted-foreground">
          <Link2 className="h-3 w-3" />
          <span>Add a new bookmark</span>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Input
            ref={titleRef}
            type="text"
            placeholder="Bookmark title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="flex-1 rounded-xl border-border/50 bg-background/50 text-foreground placeholder:text-muted-foreground/50 focus-visible:ring-1 focus-visible:ring-primary/50"
          />
          <Input
            type="url"
            placeholder="https://"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            required
            className="flex-1 rounded-xl border-border/50 bg-background/50 font-mono text-sm text-foreground placeholder:text-muted-foreground/50 focus-visible:ring-1 focus-visible:ring-primary/50"
          />
          <Button
            type="submit"
            disabled={submitting || !title.trim() || !url.trim()}
            className="gap-2 rounded-xl px-6 transition-all duration-300 hover:glow-primary"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            Save
          </Button>
        </div>
      </form>
    </motion.div>
  );
}
