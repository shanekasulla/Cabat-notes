// src/components/SuccessMessage.tsx
import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface SuccessMessageProps {
  message: string;
  icon?: keyof typeof Ionicons.glyphMap;
  onDismiss?: () => void;
}

export const SuccessMessage = ({
  message,
  icon = "checkmark-circle",
  onDismiss,
}: SuccessMessageProps) => {
  return (
    <View className="flex-row items-center bg-green-950/30 border border-green-500 rounded-xl px-4 py-3 mt-4">
      <Ionicons name={icon} size={20} color="#22c55e" />
      <Text className="text-green-500 text-sm ml-2 flex-1">{message}</Text>
      {onDismiss && (
        <Pressable onPress={onDismiss} className="ml-2">
          <Ionicons name="close" size={18} color="#22c55e" />
        </Pressable>
      )}
    </View>
  );
};
