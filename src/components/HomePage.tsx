"use client";

import { useState, useMemo } from "react";
import { Loader2, Search } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { useBookmarks } from "@/hooks/useBookmarks";
import { AuthScreen } from "@/components/AuthScreen";
import { AppHeader } from "@/components/AppHeader";
import { AddBookmarkForm } from "@/components/AddBookmarkForm";
import { BookmarkList } from "@/components/BookmarkList";
import { Input } from "@/components/ui/input";
import { Toaster } from "@/components/ui/toaster";
import { useToast } from "@/hooks/use-toast";

export function HomePage() {
  const { user, loading: authLoading, signInWithGoogle, signOut } = useAuth();
  const {
    bookmarks,
    loading: bookmarksLoading,
    error,
    addBookmark,
    deleteBookmark,
  } = useBookmarks(user?.id);
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();

  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
    } catch {
      toast({
        title: "Sign in failed",
        description: "Could not sign in with Google. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      toast({
        title: "Signed out",
        description: "You have been signed out successfully.",
      });
    } catch {
      toast({
        title: "Sign out failed",
        description: "Could not sign out. Please try again.",
        variant: "destructive",
      });
    }
  };

  const filteredBookmarks = useMemo(() => {
    if (!searchQuery.trim()) return bookmarks;
    const query = searchQuery.toLowerCase();
    return bookmarks.filter((b) => b.title.toLowerCase().includes(query));
  }, [bookmarks, searchQuery]);

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="relative">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
          <div className="absolute -inset-6 rounded-full bg-primary/5 blur-2xl" />
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen onSignIn={handleSignIn} loading={authLoading} />;
  }

  return (
    <div className="relative min-h-screen bg-background">
      <div className="pointer-events-none fixed inset-0 gradient-radial-bg" />
      <div className="pointer-events-none fixed inset-0 dot-pattern opacity-20" />

      <div className="relative z-10">
        <AppHeader user={user} onSignOut={handleSignOut} />

        <main className="mx-auto max-w-2xl px-6 py-10">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-10"
          >
            <h2 className="font-display text-2xl font-bold text-foreground">
              Your Bookmarks
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Your saved bookmarks
            </p>
          </motion.div>

          <div className="mb-8">
            <AddBookmarkForm onAdd={addBookmark} />
          </div>

          {bookmarks.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="mb-6"
            >
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/50" />
                <Input
                  type="text"
                  placeholder="Search bookmarks by title…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 rounded-xl border-border/50 bg-background/50 text-foreground placeholder:text-muted-foreground/50 focus-visible:ring-1 focus-visible:ring-primary/50"
                />
              </div>
            </motion.div>
          )}

          <BookmarkList
            bookmarks={filteredBookmarks}
            loading={bookmarksLoading}
            error={error}
            onDelete={deleteBookmark}
          />
        </main>
      </div>

      <Toaster />
    </div>
  );
}
