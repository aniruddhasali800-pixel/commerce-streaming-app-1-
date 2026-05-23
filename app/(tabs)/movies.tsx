import { ScrollView, Text, View, TextInput, TouchableOpacity, FlatList } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";

export default function MoviesScreen() {
  const colors = useColors();

  const movies = [
    { id: 1, title: "Action Adventure", genre: "Action", rating: 8.5, year: 2024 },
    { id: 2, title: "Comedy Night", genre: "Comedy", rating: 7.8, year: 2023 },
    { id: 3, title: "Sci-Fi Future", genre: "Sci-Fi", rating: 8.9, year: 2024 },
    { id: 4, title: "Drama Emotions", genre: "Drama", rating: 8.2, year: 2023 },
  ];

  const genres = ["All", "Action", "Comedy", "Drama", "Sci-Fi", "Horror"];

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="bg-background">
        {/* Header */}
        <View className="bg-primary px-6 py-6">
          <Text className="text-2xl font-bold text-background">Movies & Shows</Text>
          <Text className="text-background opacity-80 text-sm mt-1">Stream unlimited entertainment</Text>
        </View>

        {/* Search Bar */}
        <View className="px-6 py-4">
          <View className="bg-surface border border-border rounded-lg flex-row items-center px-4 py-2">
            <Text className="text-muted mr-2">🔍</Text>
            <TextInput
              className="flex-1 text-foreground py-2"
              placeholder="Search movies..."
              placeholderTextColor={colors.muted}
            />
          </View>
        </View>

        {/* Genres */}
        <View className="px-6 py-2 pb-4">
          <FlatList
            data={genres}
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

        {/* Movies List */}
        <View className="px-6 pb-8">
          <FlatList
            data={movies}
            keyExtractor={(item) => item.id.toString()}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <TouchableOpacity className="bg-surface border border-border rounded-lg p-4 mb-4">
                <View className="flex-row items-start gap-4">
                  <View className="w-20 h-28 bg-primary bg-opacity-10 rounded-lg flex items-center justify-center">
                    <Text className="text-4xl">🎬</Text>
                  </View>
                  <View className="flex-1 justify-between h-28">
                    <View>
                      <Text className="text-foreground font-semibold text-base mb-1">{item.title}</Text>
                      <Text className="text-muted text-xs mb-1">{item.genre}</Text>
                      <Text className="text-muted text-xs">{item.year}</Text>
                    </View>
                    <View className="flex-row items-center gap-1">
                      <Text className="text-warning text-lg">★</Text>
                      <Text className="text-foreground font-semibold">{item.rating}</Text>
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
