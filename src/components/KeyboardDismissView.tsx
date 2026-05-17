import { Pressable, Keyboard, Platform } from "react-native";

export function KeyboardDismissView({
  children,
}: {
  children: React.ReactNode;
}) {
  if (Platform.OS === "web") {
    return <>{children}</>;
  }

  return (
    <Pressable style={{ flex: 1 }} onPress={Keyboard.dismiss}>
      {children}
    </Pressable>
  );
}
