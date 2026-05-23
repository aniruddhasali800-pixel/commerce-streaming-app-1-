import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "@/hooks/use-auth";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";

export default function LoginScreen() {
  const router = useRouter();
  const colors = useColors();
  const { isAuthenticated, loading } = useAuth();
  const [email, setEmail] = useState("admin@commerce-streaming.com");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  React.useEffect(() => {
    if (isAuthenticated && !loading) {
      router.replace("/(tabs)");
    }
  }, [isAuthenticated, loading]);

  const handleLogin = async () => {
    if (!email || !password) {
      setError("Please enter email and password");
      return;
    }
    setIsLoading(true);
    setError("");
    
    try {
      // TODO: Implement actual login API call
      // For now, show demo credentials
      Alert.alert("Demo Credentials", `Email: ${email}\nPassword: ${password}\n\nLogin API will be implemented next.`);
      setIsLoading(false);
    } catch (err: any) {
      setError(err.message || "Login failed");
      setIsLoading(false);
    }
  };

  if (loading) {
    return (
      <ScreenContainer className="flex items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="bg-background">
        {/* Header */}
        <View className="bg-primary px-6 pt-12 pb-8">
          <Text className="text-4xl font-bold text-background mb-2">Commerce & Streaming</Text>
          <Text className="text-base text-background opacity-90">Shop & Stream Everything</Text>
        </View>

        {/* Form */}
        <View className="flex-1 px-6 pt-8">
          {error && (
            <View className="bg-error bg-opacity-10 border border-error rounded-lg p-4 mb-6">
              <Text className="text-error text-sm font-medium">{error}</Text>
            </View>
          )}

          {/* Demo Credentials Info */}
          <View className="bg-primary bg-opacity-10 border border-primary rounded-lg p-4 mb-6">
            <Text className="text-primary font-semibold text-sm mb-2">📧 Demo Admin Account</Text>
            <Text className="text-primary text-xs mb-1">Email: admin@commerce-streaming.com</Text>
            <Text className="text-primary text-xs">Check console for temporary password</Text>
          </View>

          <View className="mb-6">
            <Text className="text-foreground font-semibold mb-2">Email Address</Text>
            <TextInput
              className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
              placeholder="you@example.com"
              placeholderTextColor={colors.muted}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              editable={!isLoading}
            />
          </View>

          <View className="mb-8">
            <Text className="text-foreground font-semibold mb-2">Password</Text>
            <TextInput
              className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
              placeholder="••••••••"
              placeholderTextColor={colors.muted}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              editable={!isLoading}
            />
          </View>

          {/* Login Button */}
          <TouchableOpacity
            className="bg-primary rounded-lg py-4 mb-4"
            onPress={handleLogin}
            disabled={isLoading}
            style={{ opacity: isLoading ? 0.6 : 1 }}
          >
            {isLoading ? (
              <ActivityIndicator color={colors.background} />
            ) : (
              <Text className="text-background text-center font-semibold text-base">Sign In</Text>
            )}
          </TouchableOpacity>

          {/* Sign Up Link */}
          <View className="flex-row justify-center items-center">
            <Text className="text-muted text-sm">Don't have an account? </Text>
            <TouchableOpacity onPress={() => router.push("/signup")}>
              <Text className="text-primary font-semibold text-sm">Sign Up</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Footer */}
        <View className="px-6 pb-8 pt-4 border-t border-border">
          <Text className="text-muted text-xs text-center">
            By signing in, you agree to our Terms of Service and Privacy Policy
          </Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
