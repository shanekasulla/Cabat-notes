// hooks/useNotes.ts
import { useState, useEffect, useRef, useCallback } from "react";
import { Alert } from "react-native";
import { supabase } from "../src/lib/supabase";
import { useAuth } from "./useAuth";

interface Note {
  id: string;
  title: string;
  content: string;
  is_favorite: boolean;
  created_at: string;
  updated_at: string;
  user_id: string;
}

export const useNotes = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const { user } = useAuth();
  const subscriptionRef = useRef<any>(null);
  const pendingNoteIds = useRef<Set<string>>(new Set());

  const loadNotes = useCallback(async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from("notes")
        .select("*")
        .eq("user_id", user.id)
        .order("updated_at", { ascending: false });

      if (error) throw error;
      setNotes(data || []);
    } catch (error) {
      console.error("Error loading notes:", error);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;

    if (subscriptionRef.current) {
      subscriptionRef.current.unsubscribe();
      subscriptionRef.current = null;
    }

    const channel = supabase
      .channel(`notes_${user.id}_${Date.now()}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notes",
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          const newNote = payload.new as Note;

          if (pendingNoteIds.current.has(newNote.id)) {
            pendingNoteIds.current.delete(newNote.id);
            return;
          }

          setNotes((prev) => {
            if (prev.some((note) => note.id === newNote.id)) {
              return prev;
            }
            return [newNote, ...prev];
          });
        },
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "notes",
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          setNotes((prev) =>
            prev.map((note) =>
              note.id === payload.new.id ? (payload.new as Note) : note,
            ),
          );
        },
      )
      .on(
        "postgres_changes",
        {
          event: "DELETE",
          schema: "public",
          table: "notes",
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          setNotes((prev) => prev.filter((note) => note.id !== payload.old.id));
        },
      )
      .subscribe();

    subscriptionRef.current = channel;

    return () => {
      if (subscriptionRef.current) {
        subscriptionRef.current.unsubscribe();
        subscriptionRef.current = null;
      }
    };
  }, [user]);

  const createNote = useCallback(
    async (title: string, content: string) => {
      if (!user) return null;

      if (isCreating) {
        console.log("Already creating a note, skipping...");
        return null;
      }

      setIsCreating(true);

      try {
        const { data, error } = await supabase
          .from("notes")
          .insert([{ title, content, user_id: user.id }])
          .select()
          .single();

        if (error) throw error;

        if (data) {
          pendingNoteIds.current.add(data.id);
          setNotes((prev) => [data, ...prev]);
        }

        return data;
      } catch (error) {
        console.error("Error creating note:", error);
        Alert.alert("Error", "Failed to create note. Please try again.");
        return null;
      } finally {
        setIsCreating(false);
      }
    },
    [user, isCreating],
  );

  const updateNote = useCallback(
    async (id: string, title: string, content: string) => {
      if (!user) return null;

      try {
        const { data, error } = await supabase
          .from("notes")
          .update({ title, content, updated_at: new Date().toISOString() })
          .eq("id", id)
          .select()
          .single();

        if (error) throw error;
        return data;
      } catch (error) {
        console.error("Error updating note:", error);
        return null;
      }
    },
    [user],
  );

  const deleteNote = useCallback(
    async (id: string) => {
      if (!user) return;

      setNotes((prev) => prev.filter((note) => note.id !== id));

      try {
        const { error } = await supabase.from("notes").delete().eq("id", id);

        if (error) {
          console.error("Error deleting note:", error);
          await loadNotes();
          Alert.alert("Error", "Failed to delete note. Please try again.");
        }
      } catch (error) {
        console.error("Error deleting note:", error);
        await loadNotes();
        Alert.alert("Error", "Failed to delete note. Please try again.");
      }
    },
    [user, loadNotes],
  );

  const toggleFavorite = useCallback(
    async (id: string, isFav: boolean) => {
      if (!user) return;

      setNotes((prev) =>
        prev.map((note) =>
          note.id === id ? { ...note, is_favorite: !isFav } : note,
        ),
      );

      try {
        const { error } = await supabase
          .from("notes")
          .update({ is_favorite: !isFav })
          .eq("id", id);

        if (error) {
          await loadNotes();
          throw error;
        }
      } catch (error) {
        console.error("Error toggling favorite:", error);
        Alert.alert("Error", "Failed to update favorite status.");
      }
    },
    [user, loadNotes],
  );

  useEffect(() => {
    if (user) {
      loadNotes();
    }
  }, [user, loadNotes]);

  return {
    notes,
    isLoading,
    isCreating,

    createNote,
    updateNote,
    deleteNote,
    toggleFavorite,

    refreshNotes: loadNotes,
  };
};
