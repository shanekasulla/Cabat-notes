// app/(auth)/signup.tsx
import { useState } from "react";
import {
  View,
  Text,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useAuth } from "../../../hooks/useAuth";
import { TextInput } from "../../components/TextInput";
import { PasswordInput } from "../../components/PasswordInput";
import { ErrorMessage } from "../../components/ErrorMessage";
import { KeyboardDismissView } from "@/components/KeyboardDismissView";

export default function SignupScreen() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [username, setUsername] = useState("");
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [signupError, setSignupError] = useState<string | null>(null);
  const [isCheckingEmail, setIsCheckingEmail] = useState(false);

  const {
    isLoading,
    errors,
    signUp,
    validateEmail,
    validatePassword,
    validateConfirmPassword,
    validateUsername,
    markTouched,
    shouldShowError,
    isUsernameUnique,
    validateEmailWithUniqueness,
    setErrors,
  } = useAuth();

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
    else router.back();
  };

  const handleSignup = async () => {
    setSignupError(null);

    const result = await signUp({
      email,
      password,
      username,
      fullName: name,
      bio,
    });

    if (!result && !errors.username && !errors.email) {
      setSignupError("Failed to create account. Please try again.");
    }
  };

  const handleEmailChange = async (text: string) => {
    setEmail(text);

    setErrors((prev) => ({
      ...prev,
      email: undefined,
    }));

    if (text) {
      setIsCheckingEmail(true);
      validateEmail(text);

      if (errors.email === undefined) {
        await validateEmailWithUniqueness(text);
      }
      setIsCheckingEmail(false);
    }
  };

  const handleNext = async () => {
    if (step === 1) {
      markTouched("email");
      markTouched("password");
      markTouched("confirmPassword");

      const isEmailValid = validateEmail(email);
      const isPasswordValid = validatePassword(password);
      const isConfirmValid = validateConfirmPassword(password, confirmPassword);

      if (isEmailValid && isPasswordValid && isConfirmValid) {
        setIsCheckingEmail(true);
        const isEmailUnique = await validateEmailWithUniqueness(email);
        setIsCheckingEmail(false);

        if (isEmailUnique) {
          setStep(2);
        }
      }
    } else if (step === 2) {
      markTouched("username");

      const isValid = validateUsername(username);
      if (!isValid) return;

      const isUnique = await isUsernameUnique(username);

      if (!isUnique) {
        setErrors((prev) => ({
          ...prev,
          username: "Username is already taken",
        }));
        return;
      }

      setStep(3);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <>
            <View className="items-center mb-8">
              <Text className="text-white text-3xl font-bold mb-2">
                Create account
              </Text>
              <Text className="text-zinc-400 text-center">
                Use your email to get started
              </Text>
            </View>

            <View className="space-y-4">
              <View className="relative">
                <TextInput
                  label="Email"
                  placeholder="Email"
                  value={email}
                  onChangeText={handleEmailChange}
                  onBlur={async () => {
                    markTouched("email");
                    if (email) {
                      setIsCheckingEmail(true);
                      await validateEmailWithUniqueness(email);
                      setIsCheckingEmail(false);
                    }
                  }}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  error={errors.email}
                  showError={shouldShowError("email")}
                />
                {isCheckingEmail && email && (
                  <View className="absolute right-3 top-10">
                    <ActivityIndicator size="small" color="#gray" />
                  </View>
                )}
              </View>

              <PasswordInput
                label="Password"
                placeholder="Password"
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  validatePassword(text);
                  if (confirmPassword)
                    validateConfirmPassword(text, confirmPassword);
                }}
                onBlur={() => {
                  markTouched("password");
                  validatePassword(password);
                }}
                error={errors.password}
                showError={shouldShowError("password")}
              />

              <PasswordInput
                label="Confirm Password"
                placeholder="Confirm your password"
                value={confirmPassword}
                onChangeText={(text) => {
                  setConfirmPassword(text);
                  validateConfirmPassword(password, text);
                }}
                onBlur={() => {
                  markTouched("confirmPassword");
                  validateConfirmPassword(password, confirmPassword);
                }}
                error={errors.confirmPassword}
                showError={shouldShowError("confirmPassword")}
              />
            </View>
          </>
        );

      case 2:
        return (
          <>
            <View className="items-center mb-8">
              <Text className="text-white text-3xl font-bold mb-2">
                Choose a username
              </Text>
              <Text className="text-zinc-400 text-center">
                This is how people will find you
              </Text>
            </View>

            <View className="space-y-4">
              <TextInput
                label="Username"
                placeholder="Username"
                value={username}
                onChangeText={(text) => {
                  const lowerText = text.toLowerCase();
                  setUsername(lowerText);
                  validateUsername(lowerText);

                  setErrors((prev) => ({
                    ...prev,
                    username: undefined,
                  }));
                }}
                onBlur={() => {
                  markTouched("username");
                  validateUsername(username);
                }}
                autoCapitalize="none"
                autoCorrect={false}
                error={errors.username}
                showError={shouldShowError("username")}
              />

              <Text className="text-zinc-500 text-xs mt-1 ml-2">
                Letters, numbers, underscores only
              </Text>

              <TextInput
                label="Full name"
                containerClassName="mt-5"
                placeholder="Full name (optional)"
                value={name}
                onChangeText={setName}
              />
            </View>
          </>
        );

      case 3:
        return (
          <>
            <View className="items-center mb-8">
              <Text className="text-white text-3xl font-bold mb-2">
                Tell us about you
              </Text>
              <Text className="text-zinc-400 text-center">
                Add a bio to your profile
              </Text>
            </View>

            <TextInput
              placeholder="Bio (optional)"
              value={bio}
              onChangeText={(text) => setBio(text.slice(0, 150))}
              multiline
              numberOfLines={4}
              maxLength={150}
              className="min-h-[100px]"
            />
          </>
        );
    }
  };

  return (
    <KeyboardDismissView>
      <SafeAreaView className="flex-1 bg-black">
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className="flex-1"
        >
          <View className="flex-row items-center justify-between px-4 pt-2 pb-4 border-b border-zinc-800">
            <Pressable onPress={handleBack}>
              <Text className="text-white text-2xl">←</Text>
            </Pressable>

            <Text className="text-white font-semibold">
              {step === 1
                ? "Setup Email & Password"
                : step === 2
                  ? "Choose Username"
                  : "About You"}
            </Text>

            <View className="w-6" />
          </View>

          <View className="flex-row justify-center mt-5 px-4 py-3 gap-2">
            {[1, 2, 3].map((stepNumber) => (
              <View
                key={stepNumber}
                className={`h-1 flex-1 rounded-full ${
                  step >= stepNumber ? "bg-white" : "bg-zinc-700"
                }`}
              />
            ))}
          </View>

          <ScrollView
            contentContainerStyle={{ flexGrow: 1 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View className="px-6 pt-6 pb-8">
              {renderStep()}

              {signupError && (
                <ErrorMessage
                  message={signupError}
                  onDismiss={() => setSignupError(null)}
                />
              )}

              <Pressable
                onPress={step === 3 ? handleSignup : handleNext}
                disabled={isLoading || isCheckingEmail}
                className="mt-8 py-3 rounded-xl bg-white"
              >
                {isLoading || isCheckingEmail ? (
                  <ActivityIndicator color="black" />
                ) : (
                  <Text className="text-center text-black font-semibold">
                    {step === 3 ? "Create account" : "Next"}
                  </Text>
                )}
              </Pressable>

              <View className="flex-row justify-center mt-6">
                <Text className="text-zinc-500">Already have an account? </Text>
                <Pressable onPress={() => router.push("/(auth)/login")}>
                  <Text className="text-white font-semibold">Log in</Text>
                </Pressable>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </KeyboardDismissView>
  );
}
