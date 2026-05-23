import { ScrollView, Text, View, TextInput, TouchableOpacity, FlatList } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";

export default function BrowseScreen() {
  const colors = useColors();

  const products = [
    { id: 1, name: "Wireless Headphones", price: 79.99, category: "Electronics", rating: 4.5 },
    { id: 2, name: "Smart Watch", price: 199.99, category: "Electronics", rating: 4.8 },
    { id: 3, name: "Laptop Stand", price: 49.99, category: "Accessories", rating: 4.3 },
    { id: 4, name: "USB-C Cable", price: 12.99, category: "Accessories", rating: 4.6 },
  ];

  const categories = ["All", "Electronics", "Fashion", "Home", "Accessories"];

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="bg-background">
        {/* Header */}
        <View className="bg-primary px-6 py-6">
          <Text className="text-2xl font-bold text-background">Browse Products</Text>
          <Text className="text-background opacity-80 text-sm mt-1">Find what you need</Text>
        </View>

        {/* Search Bar */}
        <View className="px-6 py-4">
          <View className="bg-surface border border-border rounded-lg flex-row items-center px-4 py-2">
            <Text className="text-muted mr-2">🔍</Text>
            <TextInput
              className="flex-1 text-foreground py-2"
              placeholder="Search products..."
              placeholderTextColor={colors.muted}
            />
          </View>
        </View>

        {/* Categories */}
        <View className="px-6 py-2 pb-4">
          <FlatList
            data={categories}
            keyExtractor={(item) => item}
            horizontal
            scrollEnabled={false}
            renderItem={({ item, index }) => (
              <TouchableOpacity
                className={`px-4 py-2 rounded-full mr-2 ${
                  index === 0 ? "bg-primary" : "bg-surface border border-border"
                }`}
              >
                <Text
                  className={`font-semibold text-sm ${
                    index === 0 ? "text-background" : "text-foreground"
                  }`}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            )}
          />
        </View>

        {/* Products Grid */}
        <View className="px-6 pb-8">
          <FlatList
            data={products}
            keyExtractor={(item) => item.id.toString()}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <TouchableOpacity className="bg-surface border border-border rounded-lg p-4 mb-4">
                <View className="flex-row items-start gap-4">
                  <View className="w-20 h-20 bg-primary bg-opacity-10 rounded-lg flex items-center justify-center">
                    <Text className="text-3xl">📦</Text>
                  </View>
                  <View className="flex-1">
                    <Text className="text-foreground font-semibold text-base mb-1">{item.name}</Text>
                    <Text className="text-muted text-xs mb-2">{item.category}</Text>
                    <View className="flex-row justify-between items-center">
                      <Text className="text-primary font-bold text-lg">${item.price}</Text>
                      <View className="flex-row items-center gap-1">
                        <Text className="text-warning">★</Text>
                        <Text className="text-muted text-xs">{item.rating}</Text>
                      </View>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            )}
          />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
