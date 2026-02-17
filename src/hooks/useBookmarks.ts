"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Bookmark, BookmarkInsert } from "@/types/bookmark";

let supabase: ReturnType<typeof createClient>;
if (typeof window !== "undefined") {
  supabase = createClient();
}

const broadcastChannel =
  typeof window !== "undefined" ? new BroadcastChannel("bookmarks-sync") : null;

export function useBookmarks(userId: string | undefined) {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const bookmarksRef = useRef(bookmarks);
  bookmarksRef.current = bookmarks;

  // Track IDs mutated by THIS tab so Realtime skips them
  const ownMutations = useRef(new Set<string>());

  const fetchBookmarks = useCallback(async () => {
    if (!userId) return;
    try {
      setError(null);
      const { data, error: fetchError } = await supabase
        .from("bookmarks")
        .select("*")
        .order("created_at", { ascending: false });

      if (fetchError) throw fetchError;
      ownMutations.current.clear();
      setBookmarks((data as Bookmark[]) ?? []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchBookmarks();
  }, [fetchBookmarks]);

  // Cross-tab sync via BroadcastChannel (only receives from OTHER tabs)
  useEffect(() => {
    if (!broadcastChannel) return;
    const handleMessage = (event: MessageEvent) => {
      const { type, bookmark, id } = event.data;
      if (type === "ADD") {
        setBookmarks((prev) => {
          if (prev.some((b) => b.id === bookmark.id)) return prev;
          return [bookmark as Bookmark, ...prev];
        });
      } else if (type === "DELETE") {
        setBookmarks((prev) => prev.filter((b) => b.id !== id));
      }
    };
    broadcastChannel.addEventListener("message", handleMessage);
    return () => broadcastChannel.removeEventListener("message", handleMessage);
  }, []);

  // Supabase Realtime — only apply events NOT caused by this tab
  useEffect(() => {
    if (!userId) return;

    const channel = supabase
      .channel("bookmarks-realtime")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "bookmarks" },
        (payload) => {
          const newBookmark = payload.new as Bookmark;
          if (newBookmark.user_id !== userId) return;
          // If this tab caused the insert, skip it
          if (ownMutations.current.delete(newBookmark.id)) return;
          setBookmarks((prev) => {
            if (prev.some((b) => b.id === newBookmark.id)) return prev;
            return [newBookmark, ...prev];
          });
        }
      )
      .on(
        "postgres_changes",
        { event: "DELETE", schema: "public", table: "bookmarks" },
        (payload) => {
          const deletedId = (payload.old as { id: string }).id;
          // If this tab caused the delete, skip it
          if (ownMutations.current.delete(deletedId)) return;
          setBookmarks((prev) => prev.filter((b) => b.id !== deletedId));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId]);

  const addBookmark = async (bookmark: BookmarkInsert) => {
    if (!userId) return;

    const normalizedUrl = bookmark.url.toLowerCase().replace(/\/+$/, "");
    const isDuplicate = bookmarksRef.current.some(
      (b) => b.url.toLowerCase().replace(/\/+$/, "") === normalizedUrl
    );
    if (isDuplicate) {
      throw new Error("This URL has already been saved.");
    }

    const { data, error: insertError } = await supabase
      .from("bookmarks")
      .insert({ ...bookmark, user_id: userId })
      .select()
      .single();

    if (insertError) throw insertError;

    if (data) {
      const bk = data as Bookmark;
      ownMutations.current.add(bk.id);
      setBookmarks((prev) => {
        if (prev.some((b) => b.id === bk.id)) return prev;
        return [bk, ...prev];
      });
      broadcastChannel?.postMessage({ type: "ADD", bookmark: bk });
    }
  };

  const deleteBookmark = async (id: string) => {
    ownMutations.current.add(id);
    setBookmarks((prev) => prev.filter((b) => b.id !== id));

    const { error: deleteError } = await supabase
      .from("bookmarks")
      .delete()
      .eq("id", id);

    if (deleteError) {
      ownMutations.current.delete(id);
      await fetchBookmarks();
      throw deleteError;
    }

    broadcastChannel?.postMessage({ type: "DELETE", id });
  };

  return {
    bookmarks,
    loading,
    error,
    addBookmark,
    deleteBookmark,
    refetch: fetchBookmarks,
  };
}
