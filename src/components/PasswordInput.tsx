// src/components/PasswordInput.tsx
import { useState } from "react";
import { View, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import { TextInput } from "./TextInput";

interface PasswordInputProps {
  error?: string;
  showError?: boolean;
  label?: string;
  placeholder?: string;
  value: string;
  onChangeText: (text: string) => void;
  onBlur?: () => void;
  onFocus?: () => void;
  returnKeyType?: "done" | "next" | "go" | "search" | "send";
  onSubmitEditing?: () => void;
}

export const PasswordInput = ({
  error,
  showError = false,
  label = "Password",
  placeholder = "Enter your password",
  value,
  onChangeText,
  onBlur,
  onFocus,
  returnKeyType,
  onSubmitEditing,
}: PasswordInputProps) => {
  const [showPassword, setShowPassword] = useState(false);
  const hasError = showError && error;

  const topPosition = label ? 42 : 16;

  return (
    <View className="relative mt-5">
      <TextInput
        label={label}
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        onBlur={onBlur}
        onFocus={onFocus}
        secureTextEntry={!showPassword}
        error={error}
        showError={showError}
        returnKeyType={returnKeyType}
        onSubmitEditing={onSubmitEditing}
      />
      <Pressable
        onPress={() => setShowPassword(!showPassword)}
        className="absolute right-4 z-10"
        style={{ top: topPosition }}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Feather
          name={showPassword ? "eye" : "eye-off"}
          size={20}
          color={hasError ? "#ef4444" : "#a1a1aa"}
        />
      </Pressable>
    </View>
  );
};
