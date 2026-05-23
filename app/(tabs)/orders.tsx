import { ScrollView, Text, View, TouchableOpacity, FlatList } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";

export default function OrdersScreen() {
  const colors = useColors();

  const orders = [
    { id: 1, orderNumber: "ORD-001", date: "Feb 5, 2024", total: 129.99, status: "delivered" },
    { id: 2, orderNumber: "ORD-002", date: "Feb 1, 2024", total: 79.99, status: "shipped" },
    { id: 3, orderNumber: "ORD-003", date: "Jan 28, 2024", total: 199.99, status: "processing" },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "delivered":
        return colors.success;
      case "shipped":
        return colors.warning;
      case "processing":
        return colors.primary;
      default:
        return colors.muted;
    }
  };

  const getStatusLabel = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="bg-background">
        {/* Header */}
        <View className="bg-primary px-6 py-6">
          <Text className="text-2xl font-bold text-background">My Orders</Text>
          <Text className="text-background opacity-80 text-sm mt-1">Track your purchases</Text>
        </View>

        {/* Tabs */}
        <View className="px-6 py-4 flex-row gap-2 border-b border-border">
          <TouchableOpacity className="pb-3 border-b-2 border-primary">
            <Text className="text-primary font-semibold">All</Text>
          </TouchableOpacity>
          <TouchableOpacity className="pb-3">
            <Text className="text-muted font-semibold">Pending</Text>
          </TouchableOpacity>
          <TouchableOpacity className="pb-3">
            <Text className="text-muted font-semibold">Delivered</Text>
          </TouchableOpacity>
        </View>

        {/* Orders List */}
        <View className="px-6 pb-8 pt-4">
          {orders.length > 0 ? (
            <FlatList
              data={orders}
              keyExtractor={(item) => item.id.toString()}
              scrollEnabled={false}
              renderItem={({ item }) => (
                <TouchableOpacity className="bg-surface border border-border rounded-lg p-4 mb-4">
                  <View className="flex-row justify-between items-start mb-3">
                    <View>
                      <Text className="text-foreground font-semibold text-base">{item.orderNumber}</Text>
                      <Text className="text-muted text-xs mt-1">{item.date}</Text>
                    </View>
                    <View
                      className="px-3 py-1 rounded-full"
                      style={{ backgroundColor: getStatusColor(item.status) + "20" }}
                    >
                      <Text
                        className="text-xs font-semibold"
                        style={{ color: getStatusColor(item.status) }}
                      >
                        {getStatusLabel(item.status)}
                      </Text>
                    </View>
                  </View>
                  <View className="flex-row justify-between items-center pt-3 border-t border-border">
                    <Text className="text-muted text-sm">Total Amount</Text>
                    <Text className="text-primary font-bold text-lg">${item.total}</Text>
                  </View>
                </TouchableOpacity>
              )}
            />
          ) : (
            <View className="bg-surface border border-border rounded-lg p-8 items-center">
              <Text className="text-4xl mb-3">📦</Text>
              <Text className="text-foreground font-semibold text-base mb-1">No Orders Yet</Text>
              <Text className="text-muted text-sm text-center">
                Start shopping to see your orders here
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
