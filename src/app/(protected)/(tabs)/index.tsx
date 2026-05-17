// app/(protected)/(tabs)/index.tsx
import {
  View,
  Text,
  FlatList,
  Pressable,
  ActivityIndicator,
  Animated,
  Alert,
} from "react-native";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useRef } from "react";
import { useNotes } from "../../../../hooks/useNotes";
import { Feather } from "@expo/vector-icons";
import { Swipeable } from "react-native-gesture-handler";
import { GestureHandlerRootView } from "react-native-gesture-handler";

export default function NotesScreen() {
  const { notes, isLoading, refreshNotes, deleteNote } = useNotes();
  const swipeableRefs = useRef<{ [key: string]: Swipeable | null }>({});

  useFocusEffect(
    useCallback(() => {
      refreshNotes();
    }, [refreshNotes]),
  );

  const handleDelete = (id: string) => {
    Alert.alert("Delete Note", "Are you sure you want to delete this note?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => deleteNote(id),
      },
    ]);
  };

  const renderRightActions = (progress: any, dragX: any, id: string) => {
    const scale = dragX.interpolate({
      inputRange: [-100, 0],
      outputRange: [1, 0],
      extrapolate: "clamp",
    });

    return (
      <View className="flex-row items-center justify-end mt-3 mr-4">
        <Animated.View style={{ transform: [{ scale }] }}>
          <Pressable
            onPress={() => handleDelete(id)}
            className="bg-red-500 w-20 h-full rounded-2xl justify-center items-center"
          >
            <Feather name="trash-2" size={22} color="white" />
            <Text className="text-white text-xs mt-1">Delete</Text>
          </Pressable>
        </Animated.View>
      </View>
    );
  };

  const NoteCard = ({ item, index }: { item: any; index: number }) => (
    <Swipeable
      ref={(ref) => {
        if (ref) swipeableRefs.current[item.id] = ref;
      }}
      renderRightActions={(progress, dragX) =>
        renderRightActions(progress, dragX, item.id)
      }
      overshootRight={false}
    >
      <Pressable
        onPress={() => router.push(`/(protected)/note/${item.id}`)}
        className="mx-4 mb-3 p-5 rounded-2xl bg-zinc-900 border border-zinc-800 active:bg-zinc-900"
      >
        <View className="flex-row justify-between items-start">
          <View className="flex-1">
            <View className="flex-row items-center mb-2">
              <View className="w-1 h-6 bg-white rounded-full mr-2" />
              <Text className="text-white text-lg font-semibold flex-1">
                {item.title || "Untitled"}
              </Text>
            </View>

            <Text className="text-zinc-400 text-sm ml-3" numberOfLines={2}>
              {item.content || "No content"}
            </Text>

            <View className="flex-row items-center mt-3 ml-3">
              <Feather name="clock" size={12} color="#71717a" />
              <Text className="text-zinc-600 text-xs ml-1">
                {new Date(item.updated_at).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })}
              </Text>
              {item.is_favorite && (
                <>
                  <View className="w-1 h-1 rounded-full bg-zinc-600 mx-2" />
                  <Feather name="star" size={12} color="#f59e0b" />
                  <Text className="text-amber-500 text-xs ml-1">Favorite</Text>
                </>
              )}
            </View>
          </View>

          <Feather name="chevron-right" size={20} color="#52525b" />
        </View>
      </Pressable>
    </Swipeable>
  );

  const EmptyState = () => (
    <View className="flex-1 justify-center items-center py-20 px-6">
      <View className="w-28 h-28 rounded-full bg-zinc-800 items-center justify-center mb-4">
        <Feather name="file-text" size={48} color="#71717a" />
      </View>
      <Text className="text-white text-2xl font-bold mb-2">No Notes Yet</Text>
      <Text className="text-zinc-500 text-center text-base">
        Tap the + button to create your first note
      </Text>
    </View>
  );

  if (isLoading) {
    return (
      <View className="flex-1 bg-black justify-center items-center">
        <ActivityIndicator size="large" color="white" />
      </View>
    );
  }

  return (
    <GestureHandlerRootView className="flex-1 bg-black mt-5">
      <FlatList
        data={notes}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => <NoteCard item={item} index={index} />}
        ListEmptyComponent={EmptyState}
        contentContainerStyle={
          notes.length === 0 ? { flex: 1 } : { paddingBottom: 20 }
        }
        showsVerticalScrollIndicator={false}
        refreshing={isLoading}
        onRefresh={refreshNotes}
      />
    </GestureHandlerRootView>
  );
}
