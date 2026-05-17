// app/(auth)/login.tsx
import { useState } from "react";
import {
  View,
  Text,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useAuth } from "../../../hooks/useAuth";
import { TextInput } from "../../components/TextInput";
import { PasswordInput } from "../../components/PasswordInput";
import { ErrorMessage } from "../../components/ErrorMessage";
import { WarningMessage } from "@/components/WarningMessage";
import { KeyboardDismissView } from "@/components/KeyboardDismissView";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const {
    isLoading,
    errors,
    loginError,
    signIn,
    validateLoginEmail,
    validateLoginPassword,
    markTouched,
    shouldShowError,
    clearLoginError,
  } = useAuth();

  const handleLogin = async () => {
    clearLoginError();
    markTouched("email");
    markTouched("password");
    await signIn(email, password);
  };

  return (
    <KeyboardDismissView>
      <SafeAreaView className="flex-1 bg-black">
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className="flex-1"
        >
          <ScrollView
            contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
          <View className="flex-1 px-6 justify-center">
            <View className="items-center mb-12">
              <View className="w-20 h-20 rounded-3xl bg-white items-center justify-center">
                <Text className="text-black font-bold text-3xl">^o^</Text>
              </View>
              <Text className="text-white text-3xl font-bold mt-4">Notes</Text>
            </View>

            <View className="space-y-4">
              <TextInput
                label="Email"
                placeholder="Email"
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  if (text) validateLoginEmail(text);
                  clearLoginError();
                }}
                onBlur={() => {
                  markTouched("email");
                  validateLoginEmail(email);
                }}
                autoCapitalize="none"
                keyboardType="email-address"
                error={errors.email}
                showError={shouldShowError("email")}
                returnKeyType="next"
              />

              <PasswordInput
                placeholder="Password"
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (text) validateLoginPassword(text);
                  clearLoginError();
                }}
                onBlur={() => {
                  markTouched("password");
                  validateLoginPassword(password);
                }}
                error={errors.password}
                showError={shouldShowError("password")}
                returnKeyType="done"
                onSubmitEditing={handleLogin}
              />

              {loginError?.type === "unverified" && (
                <WarningMessage
                  message={loginError.message}
                  onPress={() =>
                    router.push({
                      pathname: "/(auth)/verify-email",
                      params: { email: email },
                    })
                  }
                  buttonText="Verify Email Now"
                />
              )}

              {loginError && loginError.type !== "unverified" && (
                <ErrorMessage
                  message={loginError.message}
                  icon="alert-circle"
                  onDismiss={clearLoginError}
                />
              )}

              <Pressable
                onPress={handleLogin}
                disabled={isLoading}
                className="mt-10 py-3 rounded-xl bg-white"
              >
                {isLoading ? (
                  <ActivityIndicator color="black" />
                ) : (
                  <Text className="text-center font-semibold text-base text-black">
                    Log in
                  </Text>
                )}
              </Pressable>
            </View>

            <View className="flex-row justify-center mt-8 pt-4">
              <Text className="text-zinc-500">Don't have an account? </Text>
              <Pressable onPress={() => router.push("/(auth)/signup")}>
                <Text className="text-white font-semibold">Sign up</Text>
              </Pressable>
            </View>
          </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </KeyboardDismissView>
  );
}
