// hooks/useAuth.ts
import { useState, useEffect, useCallback } from "react";
import { Alert } from "react-native";
import { router } from "expo-router";
import { supabase } from "../src/lib/supabase";
import { Session, User } from "@supabase/supabase-js";

// ===========================================================================
// Types & Interfaces
// ===========================================================================

interface SignupData {
  email: string;
  password: string;
  username: string;
  fullName?: string;
  bio?: string;
}

interface ValidationErrors {
  email?: string;
  password?: string;
  confirmPassword?: string;
  username?: string;
}

interface LoginError {
  message: string;
  type: "email" | "password" | "general" | "unverified";
}

interface TouchedFields {
  email: boolean;
  password: boolean;
  confirmPassword: boolean;
  username: boolean;
}

// ===========================================================================
// Validation Helpers
// ===========================================================================

const validationRules = {
  email: (email: string): { isValid: boolean; error?: string } => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email) {
      return { isValid: false, error: "Email is required" };
    }

    if (!emailRegex.test(email)) {
      return { isValid: false, error: "Please enter a valid email address" };
    }

    return { isValid: true };
  },

  password: (password: string): { isValid: boolean; error?: string } => {
    if (!password) {
      return { isValid: false, error: "Password is required" };
    }

    if (password.length < 6) {
      return {
        isValid: false,
        error: "Password must be at least 6 characters",
      };
    }

    if (!/[A-Z]/.test(password)) {
      return {
        isValid: false,
        error: "Password must contain at least one uppercase letter",
      };
    }

    if (!/[0-9]/.test(password)) {
      return {
        isValid: false,
        error: "Password must contain at least one number",
      };
    }

    return { isValid: true };
  },

  confirmPassword: (
    password: string,
    confirmPassword: string,
  ): { isValid: boolean; error?: string } => {
    if (!confirmPassword) {
      return { isValid: false, error: "Please confirm your password" };
    }

    if (password !== confirmPassword) {
      return { isValid: false, error: "Passwords do not match" };
    }

    return { isValid: true };
  },

  username: (username: string): { isValid: boolean; error?: string } => {
    if (!username) {
      return { isValid: false, error: "Username is required" };
    }

    if (username.length < 3) {
      return {
        isValid: false,
        error: "Username must be at least 3 characters",
      };
    }

    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      return {
        isValid: false,
        error: "Username can only contain letters, numbers, and underscores",
      };
    }

    return { isValid: true };
  },
};

// ===========================================================================
// Main Hook
// ===========================================================================

export const useAuth = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [loginError, setLoginError] = useState<LoginError | null>(null);
  const [touched, setTouched] = useState<TouchedFields>({
    email: false,
    password: false,
    confirmPassword: false,
    username: false,
  });

  useEffect(() => {
    initializeAuth();
  }, []);

  const initializeAuth = async () => {
    const {
      data: { session: initialSession },
    } = await supabase.auth.getSession();
    setSession(initialSession);
    setUser(initialSession?.user ?? null);
    setIsInitialLoading(false);

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setUser(newSession?.user ?? null);
      setIsLoading(false);
    });

    return () => subscription.unsubscribe();
  };

  const validateEmail = useCallback((email: string): boolean => {
    const result = validationRules.email(email);
    setErrors((prev) => ({ ...prev, email: result.error }));
    return result.isValid;
  }, []);

  const validatePassword = useCallback((password: string): boolean => {
    const result = validationRules.password(password);
    setErrors((prev) => ({ ...prev, password: result.error }));
    return result.isValid;
  }, []);

  const validateConfirmPassword = useCallback(
    (password: string, confirmPassword: string): boolean => {
      const result = validationRules.confirmPassword(password, confirmPassword);
      setErrors((prev) => ({ ...prev, confirmPassword: result.error }));
      return result.isValid;
    },
    [],
  );

  const validateUsername = useCallback((username: string): boolean => {
    const result = validationRules.username(username);
    setErrors((prev) => ({ ...prev, username: result.error }));
    return result.isValid;
  }, []);

  const isUsernameUnique = useCallback(
    async (username: string): Promise<boolean> => {
      const { error } = await supabase
        .from("profiles")
        .select("username")
        .eq("username", username)
        .single();

      return error?.code === "PGRST116";
    },
    [],
  );

  const isEmailUnique = useCallback(
    async (email: string): Promise<boolean> => {
      const { error } = await supabase
        .from("profiles")
        .select("email")
        .eq("email", email)
        .single();

      return error?.code === "PGRST116";
    },
    [],
  );

  const validateEmailWithUniqueness = useCallback(
    async (email: string): Promise<boolean> => {
      const basicValidation = validationRules.email(email);
      if (!basicValidation.isValid) {
        setErrors((prev) => ({ ...prev, email: basicValidation.error }));
        return false;
      }

      const isUnique = await isEmailUnique(email);
      if (!isUnique) {
        setErrors((prev) => ({
          ...prev,
          email:
            "This email is already registered. Please use a different email or log in.",
        }));
        return false;
      }

      setErrors((prev) => ({ ...prev, email: undefined }));
      return true;
    },
    [isEmailUnique],
  );

  const validateStep1 = useCallback(
    (email: string, password: string, confirmPassword: string): boolean => {
      const emailResult = validationRules.email(email);
      const passwordResult = validationRules.password(password);
      const confirmResult = validationRules.confirmPassword(
        password,
        confirmPassword,
      );

      setErrors({
        email: emailResult.error,
        password: passwordResult.error,
        confirmPassword: confirmResult.error,
        username: errors.username,
      });

      return (
        emailResult.isValid && passwordResult.isValid && confirmResult.isValid
      );
    },
    [errors.username],
  );

  const validateStep2 = useCallback((username: string): boolean => {
    const usernameResult = validationRules.username(username);
    setErrors((prev) => ({ ...prev, username: usernameResult.error }));
    return usernameResult.isValid;
  }, []);

  const validateLoginEmail = useCallback((email: string): boolean => {
    if (!email) {
      setErrors((prev) => ({ ...prev, email: "Email is required" }));
      return false;
    }
    setErrors((prev) => ({ ...prev, email: undefined }));
    return true;
  }, []);

  const validateLoginPassword = useCallback((password: string): boolean => {
    if (!password) {
      setErrors((prev) => ({ ...prev, password: "Password is required" }));
      return false;
    }
    setErrors((prev) => ({ ...prev, password: undefined }));
    return true;
  }, []);

  const validateLoginForm = useCallback(
    (email: string, password: string): boolean => {
      const isEmailValid = validateLoginEmail(email);
      const isPasswordValid = validateLoginPassword(password);
      return isEmailValid && isPasswordValid;
    },
    [validateLoginEmail, validateLoginPassword],
  );

  const markTouched = useCallback((field: keyof TouchedFields) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }, []);

  const shouldShowError = useCallback(
    (field: keyof TouchedFields): boolean => {
      return touched[field] === true && errors[field] !== undefined;
    },
    [touched, errors],
  );

  const clearError = useCallback((field: keyof ValidationErrors) => {
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }, []);

  const clearErrors = useCallback(() => {
    setErrors({});
  }, []);

  const clearLoginError = useCallback(() => {
    setLoginError(null);
  }, []);

  const signIn = useCallback(
    async (email: string, password: string): Promise<boolean> => {
      setLoginError(null);

      if (!validateLoginForm(email, password)) {
        return false;
      }

      setIsLoading(true);

      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        if (!data.user?.email_confirmed_at) {
          await supabase.auth.signOut();
          setLoginError({
            message: "Please verify your email address before logging in.",
            type: "unverified",
          });
          return false;
        }

        router.replace("/(protected)/(tabs)");
        return true;
      } catch (error: any) {
        console.error("Login error:", error);
        handleLoginError(error);
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [validateLoginForm],
  );

  const handleLoginError = (error: any) => {
    if (error.message.includes("Invalid login credentials")) {
      setLoginError({
        message: "Invalid email or password. Please try again.",
        type: "general",
      });
    } else if (error.message.includes("Email not confirmed")) {
      setLoginError({
        message: "Please verify your email before logging in.",
        type: "unverified",
      });
    } else {
      setLoginError({
        message: error.message || "Failed to log in. Please try again.",
        type: "general",
      });
    }
  };

  const signUp = useCallback(
    async (data: SignupData): Promise<boolean> => {
      const isEmailValid = await validateEmailWithUniqueness(data.email);
      const isPasswordValid = validatePassword(data.password);
      const isUsernameValid = validateUsername(data.username);

      if (!isEmailValid || !isPasswordValid || !isUsernameValid) {
        return false;
      }

      setIsLoading(true);

      try {
        const { error: signUpError } = await supabase.auth.signUp({
          email: data.email,
          password: data.password,
          options: {
            data: {
              username: data.username,
              full_name: data.fullName || "",
              bio: data.bio || "",
            },
          },
        });

        if (signUpError) {
          if (signUpError.message.includes("already registered")) {
            setErrors((prev) => ({
              ...prev,
              email: "This email is already registered",
            }));
            return false;
          }
          throw signUpError;
        }

        router.push({
          pathname: "/(auth)/verify-email",
          params: { email: data.email },
        });

        return true;
      } catch (error: any) {
        console.error("Signup error:", error);
        handleSignupError(error);
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [validateEmailWithUniqueness, validatePassword, validateUsername],
  );

  const handleSignupError = (error: any) => {
    if (error.message.includes("already registered")) {
      setErrors((prev) => ({
        ...prev,
        email: "This email is already registered",
      }));
    } else {
      Alert.alert(
        "Signup Error",
        error.message || "Failed to create account. Please try again.",
      );
    }
  };

  const signOut = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      router.replace("/(auth)/login");
    } catch (error: any) {
      console.error("Sign out error:", error);
      Alert.alert("Error", "Failed to sign out. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    isLoading,
    isInitialLoading,
    user,
    session,
    errors,
    touched,
    loginError,

    signUp,
    signIn,
    signOut,

    validateEmail,
    validatePassword,
    validateConfirmPassword,
    validateUsername,
    validateLoginEmail,
    validateLoginPassword,
    validateLoginForm,
    validateStep1,
    validateStep2,
    validateEmailWithUniqueness,

    isUsernameUnique,
    isEmailUnique,

    markTouched,
    shouldShowError,
    clearError,
    clearErrors,
    clearLoginError,

    setErrors,
  };
};
