// src/components/TextInput.tsx
import {
  View,
  Text,
  TextInput as RNTextInput,
  TextInputProps,
} from "react-native";
import { forwardRef } from "react";

interface CustomTextInputProps extends TextInputProps {
  error?: string;
  showError?: boolean;
  label?: string;
  containerClassName?: string;
  rightIcon?: React.ReactNode;
  fixedHeight?: boolean;
  returnKeyType?: "done" | "next" | "go" | "search" | "send";
  onSubmitEditing?: () => void;
}

export const TextInput = forwardRef<RNTextInput, CustomTextInputProps>(
  (
    {
      error,
      showError = false,
      label,
      containerClassName = "",
      className = "",
      placeholderTextColor,
      selectionColor,
      rightIcon,
      fixedHeight = true,
      multiline = false,
      returnKeyType,
      onSubmitEditing,
      ...props
    },
    ref,
  ) => {
    const hasError = showError && error;

    return (
      <View className={containerClassName}>
        {label && (
          <Text className="text-white text-sm font-semibold mb-2 ml-1">
            {label}
          </Text>
        )}

        <View
          className={`relative rounded-xl border ${
            hasError
              ? "border-red-500 bg-red-950/20"
              : "border-zinc-800 bg-zinc-900"
          }`}
        >
          <RNTextInput
            ref={ref}
            className={`text-white text-base px-4 ${rightIcon ? "pr-12" : ""} ${className}`}
            style={{
              height: fixedHeight && !multiline ? 50 : undefined,
              minHeight: multiline ? 100 : undefined,
              paddingTop: 0,
              paddingBottom: 0,
              textAlignVertical: "center",
            }}
            placeholderTextColor={
              hasError ? "#ef4444" : placeholderTextColor || "#666"
            }
            selectionColor={selectionColor || "white"}
            cursorColor={"white"}
            multiline={multiline}
            returnKeyType={returnKeyType}
            onSubmitEditing={onSubmitEditing}
            {...props}
          />
          {rightIcon && (
            <View className="absolute right-3 top-3.5">{rightIcon}</View>
          )}
        </View>

        {hasError && (
          <Text className="text-red-500 text-xs mt-1 ml-2">{error}</Text>
        )}
      </View>
    );
  },
);

TextInput.displayName = "TextInput";
