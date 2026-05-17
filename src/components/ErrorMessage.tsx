// src/components/ErrorMessage.tsx
import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface ErrorMessageProps {
  message: string;
  icon?: keyof typeof Ionicons.glyphMap;
  onDismiss?: () => void;
}

export const ErrorMessage = ({
  message,
  icon = "alert-circle",
  onDismiss,
}: ErrorMessageProps) => {
  return (
    <View className="flex-row items-center bg-red-950/30 border border-red-500 rounded-xl px-4 py-3 mt-4">
      <Ionicons name={icon} size={20} color="#ef4444" />
      <Text className="text-red-500 text-sm ml-2 flex-1">{message}</Text>
      {onDismiss && (
        <Pressable onPress={onDismiss} className="ml-2">
          <Ionicons name="close" size={18} color="#ef4444" />
        </Pressable>
      )}
    </View>
  );
};
