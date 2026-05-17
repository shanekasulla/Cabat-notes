// src/components/WarningMessage.tsx
import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface WarningMessageProps {
  message: string;
  onPress?: () => void;
  buttonText?: string;
  icon?: keyof typeof Ionicons.glyphMap;
}

export const WarningMessage = ({
  message,
  onPress,
  buttonText = "Verify Email",
  icon = "warning",
}: WarningMessageProps) => {
  return (
    <View className="bg-yellow-950/30 border border-yellow-500 rounded-xl px-4 py-3 mt-4">
      <View className="flex-row items-center">
        <Ionicons name={icon} size={20} color="#eab308" />
        <Text className="text-yellow-500 text-sm ml-2 flex-1">{message}</Text>
      </View>
      {onPress && (
        <Pressable onPress={onPress} className="mt-2 ml-7">
          <Text className="text-yellow-500 text-sm font-semibold">
            {buttonText} →
          </Text>
        </Pressable>
      )}
    </View>
  );
};
