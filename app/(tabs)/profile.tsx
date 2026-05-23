import { ScrollView, Text, View, TouchableOpacity, Alert } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useAuth } from "@/hooks/use-auth";
import { useColors } from "@/hooks/use-colors";

export default function ProfileScreen() {
  const router = useRouter();
  const colors = useColors();
  const { user, logout, isAuthenticated } = useAuth();

  const handleLogout = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", onPress: () => {} },
      {
        text: "Sign Out",
        onPress: async () => {
          await logout();
          router.replace("/login");
        },
      },
    ]);
  };

  if (!isAuthenticated) {
    return (
      <ScreenContainer className="flex items-center justify-center gap-4">
        <Text className="text-2xl font-bold text-foreground">Sign in to your account</Text>
        <TouchableOpacity
          className="bg-primary px-8 py-3 rounded-lg mt-4"
          onPress={() => router.push("/login")}
        >
          <Text className="text-background font-semibold">Sign In</Text>
        </TouchableOpacity>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="bg-background">
        {/* Header */}
        <View className="bg-primary px-6 py-6">
          <Text className="text-2xl font-bold text-background">Profile</Text>
          <Text className="text-background opacity-80 text-sm mt-1">Manage your account</Text>
        </View>

        {/* User Info Card */}
        <View className="px-6 py-6">
          <View className="bg-surface border border-border rounded-lg p-6 items-center">
            <View className="w-20 h-20 bg-primary bg-opacity-20 rounded-full flex items-center justify-center mb-4">
              <Text className="text-4xl">👤</Text>
            </View>
            <Text className="text-foreground font-bold text-xl mb-1">{user?.name || "User"}</Text>
            <Text className="text-muted text-sm">{user?.email || "No email"}</Text>
          </View>
        </View>

        {/* Menu Items */}
        <View className="px-6 gap-3 pb-8">
          {/* Account Settings */}
          <TouchableOpacity className="bg-surface border border-border rounded-lg p-4 flex-row justify-between items-center">
            <View className="flex-row items-center gap-3">
              <Text className="text-2xl">⚙️</Text>
              <View>
                <Text className="text-foreground font-semibold">Account Settings</Text>
                <Text className="text-muted text-xs">Update your profile</Text>
              </View>
            </View>
            <Text className="text-muted">›</Text>
          </TouchableOpacity>

          {/* Addresses */}
          <TouchableOpacity className="bg-surface border border-border rounded-lg p-4 flex-row justify-between items-center">
            <View className="flex-row items-center gap-3">
              <Text className="text-2xl">📍</Text>
              <View>
                <Text className="text-foreground font-semibold">Saved Addresses</Text>
                <Text className="text-muted text-xs">Manage delivery addresses</Text>
              </View>
            </View>
            <Text className="text-muted">›</Text>
          </TouchableOpacity>

          {/* Payment Methods */}
          <TouchableOpacity className="bg-surface border border-border rounded-lg p-4 flex-row justify-between items-center">
            <View className="flex-row items-center gap-3">
              <Text className="text-2xl">💳</Text>
              <View>
                <Text className="text-foreground font-semibold">Payment Methods</Text>
                <Text className="text-muted text-xs">Manage payment options</Text>
              </View>
            </View>
            <Text className="text-muted">›</Text>
          </TouchableOpacity>

          {/* Wishlist */}
          <TouchableOpacity className="bg-surface border border-border rounded-lg p-4 flex-row justify-between items-center">
            <View className="flex-row items-center gap-3">
              <Text className="text-2xl">❤️</Text>
              <View>
                <Text className="text-foreground font-semibold">Wishlist</Text>
                <Text className="text-muted text-xs">Your saved items</Text>
              </View>
            </View>
            <Text className="text-muted">›</Text>
          </TouchableOpacity>

          {/* Help & Support */}
          <TouchableOpacity className="bg-surface border border-border rounded-lg p-4 flex-row justify-between items-center">
            <View className="flex-row items-center gap-3">
              <Text className="text-2xl">❓</Text>
              <View>
                <Text className="text-foreground font-semibold">Help & Support</Text>
                <Text className="text-muted text-xs">Get help with your account</Text>
              </View>
            </View>
            <Text className="text-muted">›</Text>
          </TouchableOpacity>

          {/* Sign Out Button */}
          <TouchableOpacity
            className="bg-error bg-opacity-10 border border-error rounded-lg p-4 flex-row justify-between items-center mt-4"
            onPress={handleLogout}
          >
            <View className="flex-row items-center gap-3">
              <Text className="text-2xl">🚪</Text>
              <View>
                <Text className="text-error font-semibold">Sign Out</Text>
                <Text className="text-error text-xs opacity-70">Leave your account</Text>
              </View>
            </View>
            <Text className="text-error">›</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
