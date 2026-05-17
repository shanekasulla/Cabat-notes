// app/(protected)/note/[id].tsx
import { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ActivityIndicator,
  StatusBar,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNotes } from "../../../../hooks/useNotes";
import { Feather } from "@expo/vector-icons";
import { supabase } from "../../../../src/lib/supabase";

export default function NoteDetailScreen() {
  const { id } = useLocalSearchParams();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const { updateNote } = useNotes();

  useEffect(() => {
    loadNote();
  }, [id]);

  const loadNote = async () => {
    try {
      const { data, error } = await supabase
        .from("notes")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;
      setTitle(data.title || "");
      setContent(data.content || "");
    } catch (error) {
      console.error("Error loading note:", error);
      Alert.alert("Error", "Failed to load note");
      router.back();
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!title.trim() && !content.trim()) {
      Alert.alert("Error", "Please enter some content");
      return;
    }

    setIsSaving(true);
    const updated = await updateNote(
      id as string,
      title.trim() || "Untitled",
      content.trim(),
    );
    setIsSaving(false);

    if (updated) {
      router.back();
    }
  };

  if (isLoading) {
    return (
      <View className="flex-1 bg-zinc-950 justify-center items-center">
        <ActivityIndicator size="large" color="white" />
      </View>
    );
  }

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#18181b" />
      <SafeAreaView className="flex-1 bg-zinc-900">
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className="flex-1"
          keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
        >
          <View className="flex-row justify-between items-center px-4 py-4 border-b border-zinc-800 bg-zinc-900">
            <Pressable
              onPress={() => router.back()}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Feather name="arrow-left" size={24} color="white" />
            </Pressable>

            <Text className="text-white text-lg font-semibold absolute left-0 right-0 text-center">
              Edit Note
            </Text>

            <View className="w-6" />
          </View>

          <ScrollView
            className="flex-1 bg-zinc-950"
            contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <TextInput
              placeholder="Title"
              placeholderTextColor="#52525b"
              value={title}
              onChangeText={setTitle}
              cursorColor="white"
              selectionColor="white"
              className="text-white text-3xl font-bold mb-6"
            />

            <TextInput
              placeholder="Start writing..."
              placeholderTextColor="#52525b"
              value={content}
              onChangeText={setContent}
              multiline
              cursorColor="white"
              selectionColor="white"
              className="text-white text-base"
              style={{ minHeight: 300 }}
              textAlignVertical="top"
            />
          </ScrollView>

          <View className="px-4 py-3 border-t border-zinc-800 bg-zinc-950">
            <Pressable
              onPress={handleSave}
              disabled={isSaving}
              className="py-4 rounded-2xl bg-white flex-row items-center justify-center gap-2"
            >
              {isSaving ? (
                <ActivityIndicator color="black" size="small" />
              ) : (
                <>
                  <Feather name="check" size={20} color="black" />
                  <Text className="text-black font-semibold text-base">
                    Save Changes
                  </Text>
                </>
              )}
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </>
  );
}
