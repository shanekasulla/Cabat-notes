// app/(protected)/note/new.tsx
import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StatusBar,
  ActivityIndicator,
} from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNotes } from "../../../../hooks/useNotes";
import { Feather } from "@expo/vector-icons";

export default function NewNoteScreen() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const { createNote, isCreating } = useNotes();

  const isEmpty = !title.trim() && !content.trim();
  const isDisabled = isCreating || isEmpty;

  const handleSave = async () => {
    if (isEmpty) return;
    if (isCreating) return;

    const note = await createNote(title.trim() || "Untitled", content.trim());
    if (note) {
      router.back();
    }
  };

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#09090b" />
      <SafeAreaView className="flex-1 bg-zinc-950">
        <View className="flex-row justify-between items-center px-4 py-4 border-b border-zinc-900">
          <Pressable onPress={() => router.back()} disabled={isCreating}>
            <Feather
              name="arrow-left"
              size={24}
              color={isCreating ? "#52525b" : "white"}
            />
          </Pressable>

          <Text className="text-white text-lg font-semibold">New Note</Text>

          <Pressable onPress={handleSave} disabled={isDisabled}>
            {isCreating ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <Text
                className={`font-semibold ${
                  isEmpty ? "text-zinc-600" : "text-white"
                }`}
              >
                Save
              </Text>
            )}
          </Pressable>
        </View>

        <View className="flex-1 p-4 bg-black">
          <TextInput
            placeholder="Title"
            placeholderTextColor="#52525b"
            value={title}
            onChangeText={setTitle}
            cursorColor="white"
            selectionColor="white"
            editable={!isCreating}
            className="text-white text-2xl font-bold mb-4"
          />

          <TextInput
            placeholder="Start writing..."
            placeholderTextColor="#52525b"
            value={content}
            onChangeText={setContent}
            multiline
            cursorColor="white"
            selectionColor="white"
            editable={!isCreating}
            className="text-white text-base flex-1"
            textAlignVertical="top"
          />
        </View>
      </SafeAreaView>
    </>
  );
}
