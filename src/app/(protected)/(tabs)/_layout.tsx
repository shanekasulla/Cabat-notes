// app/(protected)/(tabs)/_layout.tsx
import { Tabs } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { View, Pressable } from "react-native";
import { router, useSegments } from "expo-router";
import { useState, useEffect } from "react";

export default function TabsLayout() {
  const segments = useSegments();
  const [activeTab, setActiveTab] = useState("notes");

  useEffect(() => {
    const currentRoute = segments[segments.length - 1];
    if (currentRoute === "(tabs)" || currentRoute === "index") {
      setActiveTab("notes");
    } else if (currentRoute === "profile") {
      setActiveTab("profile");
    }
  }, [segments]);

  return (
    <>
      <Tabs
        screenOptions={{
          headerShown: true,
          headerStyle: { backgroundColor: "#18181b" },
          headerTitleStyle: {
            color: "#ffffff",
            fontSize: 20,
            fontWeight: "600",
          },
          headerShadowVisible: false,
          tabBarStyle: { display: "none" },
        }}
      >
        <Tabs.Screen name="index" options={{ title: "Notes" }} />
        <Tabs.Screen name="profile" options={{ title: "Profile" }} />
      </Tabs>

      <View className="absolute bottom-0 left-1 right-1 h-16 bg-black flex-row items-center justify-around mb-3">
        <Pressable
          onPress={() => {
            setActiveTab("notes");
            router.push("/(protected)/(tabs)");
          }}
          className="items-center flex-1"
        >
          <Feather
            name="home"
            size={24}
            color={activeTab === "notes" ? "#fff" : "#71717a"}
          />
        </Pressable>
        <Pressable
          onPress={() => router.push("/(protected)/note/new")}
          className="w-14 h-14 rounded-full bg-white items-center justify-center -mt-8 shadow-lg z-10"
          style={{ elevation: 8 }}
        >
          <Feather name="plus" size={28} color="black" />
        </Pressable>
        <Pressable
          onPress={() => {
            setActiveTab("profile");
            router.push("/(protected)/(tabs)/profile");
          }}
          className="items-center flex-1"
        >
          <Feather
            name="user"
            size={24}
            color={activeTab === "profile" ? "#fff" : "#71717a"}
          />
        </Pressable>
      </View>
    </>
  );
}
