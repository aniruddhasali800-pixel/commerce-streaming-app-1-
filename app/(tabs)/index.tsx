import { ScrollView, Text, View, TouchableOpacity, FlatList } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useAuth } from "@/hooks/use-auth";
import { useColors } from "@/hooks/use-colors";

export default function HomeScreen() {
  const router = useRouter();
  const colors = useColors();
  const { user, isAuthenticated, loading } = useAuth();

  // Mock data for featured products
  const featuredProducts = [
    { id: 1, name: "Wireless Headphones", price: 79.99, image: "🎧" },
    { id: 2, name: "Smart Watch", price: 199.99, image: "⌚" },
    { id: 3, name: "Laptop Stand", price: 49.99, image: "💻" },
  ];

  // Mock data for featured movies
  const featuredMovies = [
    { id: 1, title: "Action Adventure", genre: "Action", rating: 8.5, image: "🎬" },
    { id: 2, title: "Comedy Night", genre: "Comedy", rating: 7.8, image: "😂" },
    { id: 3, title: "Sci-Fi Future", genre: "Sci-Fi", rating: 8.9, image: "🚀" },
  ];

  if (loading) {
    return (
      <ScreenContainer className="flex items-center justify-center">
        <Text className="text-muted">Loading...</Text>
      </ScreenContainer>
    );
  }

  if (!isAuthenticated) {
    return (
      <ScreenContainer className="flex items-center justify-center gap-4">
        <Text className="text-2xl font-bold text-foreground">Welcome to Commerce & Streaming</Text>
        <Text className="text-muted text-center">Sign in to start shopping and streaming</Text>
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
          <Text className="text-2xl font-bold text-background">Welcome, {user?.name || "User"}</Text>
          <Text className="text-background opacity-80 text-sm mt-1">Shop & Stream Everything</Text>
        </View>

        {/* Quick Actions */}
        <View className="px-6 py-6 gap-3">
          <View className="flex-row gap-3">
            <TouchableOpacity
              className="flex-1 bg-primary bg-opacity-10 border border-primary rounded-lg py-4 px-4"
              onPress={() => router.push("/(tabs)/browse")}
            >
              <Text className="text-primary font-semibold text-center">🛍️ Browse Products</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-1 bg-secondary bg-opacity-10 border border-secondary rounded-lg py-4 px-4"
              onPress={() => router.push("/(tabs)/movies")}
            >
              <Text className="text-secondary font-semibold text-center">🎬 Watch Movies</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Featured Products Section */}
        <View className="px-6 py-4">
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-lg font-bold text-foreground">Featured Products</Text>
            <TouchableOpacity onPress={() => router.push("/(tabs)/browse")}>
              <Text className="text-primary font-semibold text-sm">See All</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={featuredProducts}
            keyExtractor={(item) => item.id.toString()}
            horizontal
            scrollEnabled={false}
            renderItem={({ item }) => (
              <View className="bg-surface rounded-lg p-4 mr-4 w-32 border border-border">
                <Text className="text-4xl text-center mb-2">{item.image}</Text>
                <Text className="text-foreground font-semibold text-sm mb-1 line-clamp-2">{item.name}</Text>
                <Text className="text-primary font-bold text-sm">${item.price}</Text>
              </View>
            )}
          />
        </View>

        {/* Featured Movies Section */}
        <View className="px-6 py-4">
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-lg font-bold text-foreground">Featured Movies</Text>
            <TouchableOpacity onPress={() => router.push("/(tabs)/movies")}>
              <Text className="text-primary font-semibold text-sm">See All</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={featuredMovies}
            keyExtractor={(item) => item.id.toString()}
            horizontal
            scrollEnabled={false}
            renderItem={({ item }) => (
              <View className="bg-surface rounded-lg p-4 mr-4 w-32 border border-border">
                <Text className="text-4xl text-center mb-2">{item.image}</Text>
                <Text className="text-foreground font-semibold text-sm mb-1">{item.title}</Text>
                <View className="flex-row justify-between items-center">
                  <Text className="text-muted text-xs">{item.genre}</Text>
                  <Text className="text-warning font-semibold text-xs">★ {item.rating}</Text>
                </View>
              </View>
            )}
          />
        </View>

        {/* Recent Orders Section */}
        <View className="px-6 py-4 pb-8">
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-lg font-bold text-foreground">Recent Orders</Text>
            <TouchableOpacity onPress={() => router.push("/(tabs)/orders")}>
              <Text className="text-primary font-semibold text-sm">View All</Text>
            </TouchableOpacity>
          </View>
          <View className="bg-surface border border-border rounded-lg p-4">
            <Text className="text-muted text-sm text-center">No recent orders</Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
