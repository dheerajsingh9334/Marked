"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Bookmark, BookmarkInsert } from "@/types/bookmark";

const supabase = createClient();
const broadcastChannel = typeof window !== "undefined" ? new BroadcastChannel("bookmarks-sync") : null;

export function useBookmarks(userId: string | undefined) {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const bookmarksRef = useRef(bookmarks);
  bookmarksRef.current = bookmarks;

  const fetchBookmarks = useCallback(async () => {
    if (!userId) return;
    try {
      setError(null);
      const { data, error: fetchError } = await supabase
        .from("bookmarks")
        .select("*")
        .order("created_at", { ascending: false });

      if (fetchError) throw fetchError;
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

  // Cross-tab sync via BroadcastChannel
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

  // Supabase Realtime
  useEffect(() => {
    if (!userId) return;

    const channel = supabase
      .channel("bookmarks-realtime")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "bookmarks" },
        (payload) => {
          const newBookmark = payload.new as Bookmark;
          if (newBookmark.user_id === userId) {
            setBookmarks((prev) => {
              if (prev.some((b) => b.id === newBookmark.id)) return prev;
              return [newBookmark, ...prev];
            });
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "DELETE", schema: "public", table: "bookmarks" },
        (payload) => {
          const deletedId = (payload.old as { id: string }).id;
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
      setBookmarks((prev) => [data as Bookmark, ...prev]);
      broadcastChannel?.postMessage({ type: "ADD", bookmark: data });
    }
  };

  const deleteBookmark = async (id: string) => {
    setBookmarks((prev) => prev.filter((b) => b.id !== id));

    const { error: deleteError } = await supabase
      .from("bookmarks")
      .delete()
      .eq("id", id);

    if (deleteError) {
      await fetchBookmarks();
      throw deleteError;
    }

    broadcastChannel?.postMessage({ type: "DELETE", id });
  };

  return { bookmarks, loading, error, addBookmark, deleteBookmark, refetch: fetchBookmarks };
}
