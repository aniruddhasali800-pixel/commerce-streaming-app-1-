import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";

export default function SignUpScreen() {
  const router = useRouter();
  const colors = useColors();
  const [role, setRole] = useState<"user" | "vendor">("user");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSignUp = async () => {
    if (!name || !email || !password || !confirmPassword) {
      setError("Please fill in all fields");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    setIsLoading(true);
    setError("");
    // TODO: Implement actual sign-up logic
    setTimeout(() => {
      setIsLoading(false);
      setError("Sign-up functionality will be implemented");
    }, 1000);
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="bg-background">
        {/* Header */}
        <View className="bg-primary px-6 pt-8 pb-6">
          <TouchableOpacity onPress={() => router.back()} className="mb-4">
            <Text className="text-background text-lg font-semibold">← Back</Text>
          </TouchableOpacity>
          <Text className="text-3xl font-bold text-background mb-2">Create Account</Text>
          <Text className="text-base text-background opacity-90">Join our platform</Text>
        </View>

        {/* Form */}
        <View className="flex-1 px-6 pt-6">
          {error && (
            <View className="bg-error bg-opacity-10 border border-error rounded-lg p-4 mb-6">
              <Text className="text-error text-sm font-medium">{error}</Text>
            </View>
          )}

          {/* Role Selection */}
          <View className="mb-6">
            <Text className="text-foreground font-semibold mb-3">I want to:</Text>
            <View className="flex-row gap-3">
              <TouchableOpacity
                className={`flex-1 py-3 px-4 rounded-lg border-2 ${
                  role === "user"
                    ? "bg-primary border-primary"
                    : "bg-surface border-border"
                }`}
                onPress={() => setRole("user")}
              >
                <Text
                  className={`text-center font-semibold ${
                    role === "user" ? "text-background" : "text-foreground"
                  }`}
                >
                  Shop
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                className={`flex-1 py-3 px-4 rounded-lg border-2 ${
                  role === "vendor"
                    ? "bg-primary border-primary"
                    : "bg-surface border-border"
                }`}
                onPress={() => setRole("vendor")}
              >
                <Text
                  className={`text-center font-semibold ${
                    role === "vendor" ? "text-background" : "text-foreground"
                  }`}
                >
                  Sell
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Name */}
          <View className="mb-4">
            <Text className="text-foreground font-semibold mb-2">Full Name</Text>
            <TextInput
              className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
              placeholder="John Doe"
              placeholderTextColor={colors.muted}
              value={name}
              onChangeText={setName}
              editable={!isLoading}
            />
          </View>

          {/* Email */}
          <View className="mb-4">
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

          {/* Password */}
          <View className="mb-4">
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

          {/* Confirm Password */}
          <View className="mb-8">
            <Text className="text-foreground font-semibold mb-2">Confirm Password</Text>
            <TextInput
              className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
              placeholder="••••••••"
              placeholderTextColor={colors.muted}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry
              editable={!isLoading}
            />
          </View>

          {/* Sign Up Button */}
          <TouchableOpacity
            className="bg-primary rounded-lg py-4 mb-4"
            onPress={handleSignUp}
            disabled={isLoading}
            style={{ opacity: isLoading ? 0.6 : 1 }}
          >
            {isLoading ? (
              <ActivityIndicator color={colors.background} />
            ) : (
              <Text className="text-background text-center font-semibold text-base">Create Account</Text>
            )}
          </TouchableOpacity>

          {/* Login Link */}
          <View className="flex-row justify-center items-center">
            <Text className="text-muted text-sm">Already have an account? </Text>
            <TouchableOpacity onPress={() => router.back()}>
              <Text className="text-primary font-semibold text-sm">Sign In</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
