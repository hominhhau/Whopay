import CustomStoreList from "@/components/cardstorepoint/CustomStoreList";
import SimpleStoreCard from "@/components/cardstorepoint/SimpleStoreCard";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Alert, SafeAreaView, ScrollView, Text, TextInput, TouchableOpacity, View, ActivityIndicator, RefreshControl, Image } from "react-native";
import { useAuthStore } from "../../stores/authStore";
import { styles } from "../../style/points.styles";
import storeCustomerService, { type StoreCustomer } from "@/services/storeCustomerService";

export default function PointsScreen() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [storeCustomers, setStoreCustomers] = useState<StoreCustomer[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch store customers by phone
  const fetchStoreCustomers = async (phone: string, isRefresh: boolean = false) => {
    if (!phone.trim()) {
      setStoreCustomers([]);
      return;
    }

    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);
    
    try {
      const response = await storeCustomerService.getAllStoreCustomersByPhone({ phone });
      if (response.success && response.data) {
        setStoreCustomers(response.data);
      } else {
        setError(response.message || 'Có lỗi xảy ra khi tải dữ liệu');
        setStoreCustomers([]);
      }
    } catch (err) {
      console.error('Error fetching store customers:', err);
      setError('Không thể kết nối đến server');
    } finally {
      if (isRefresh) {
        setRefreshing(false);
      } else {
        setLoading(false);
      }
    }
  };

  // Handle refresh
  const onRefresh = async () => {
    if (user?.phone) {
      await fetchStoreCustomers(user.phone, true);
    }
  };

  // Debounced search effect
  useEffect(() => {
    const timer = setTimeout(() => {
      if (user?.phone) {
        fetchStoreCustomers(user.phone);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [user?.phone]);

  // Convert store customers to display format
  const stores = useMemo(() => {
    return storeCustomers.map((customer) => ({
      id: customer._id,
      icon: "storefront-outline" as const,
      title: customer.storeId.storeName,
      subtitle: `Điểm tích lũy: ${customer.loyaltyInfo?.currentPoints || 0} | Hạng: ${customer.loyaltyInfo?.currentTier || 'Chưa xếp hạng'}`,
      detailedInfo: {
        loyalty: customer.loyaltyInfo,
        spending: customer.spendingInfo,
        promotion: customer.promotionInfo,
      },
      customerInfo: customer.customerInfo,
      storeInfo: customer.storeId,
      loyaltyInfo: customer.loyaltyInfo,
      spendingInfo: customer.spendingInfo,
      promotionInfo: customer.promotionInfo,
    }));
  }, [storeCustomers]);

  // Lọc danh sách theo query
  const filteredStores = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return stores;
    return stores.filter(
      s =>
        s.title.toLowerCase().includes(q) ||
        s.subtitle.toLowerCase().includes(q)
    );
  }, [query, stores]);

  return (
    <SafeAreaView style={styles.container}>
    {/* Background Image */}
        <Image 
          source={require('../../assets/images/background.png')} 
          style={styles.backgroundImage}
          resizeMode="cover"
        />

      {/* Header */}
      <View style={styles.headerContainer}>
        <Text style={styles.titleHeader}>
          Xin chào, {user?.fullName || "Username"} !
        </Text>
        <TouchableOpacity 
          style={styles.notificationIcon}
          onPress={() => router.push("/notifications/notifications")}
        >
          <Ionicons name="notifications-outline" size={24} color="#ff7875" />
        </TouchableOpacity>
      </View>

      {/* Body */}
      <View style={styles.bodyContainer}>
        {/* Section Title */}
        <Text style={styles.sectionTitle}>Danh sách cửa hàng</Text>

        {/* Search Container */}
        <View style={styles.searchContainer}>
          <View style={styles.searchBar}>
            <Ionicons name="search-outline" size={20} color="#8e8e93" />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Tìm kiếm cửa hàng"
              placeholderTextColor="#8e8e93"
              style={styles.searchInput}
              returnKeyType="search"
            />
            {query.length > 0 && (
              <TouchableOpacity 
                onPress={() => setQuery("")} 
                style={styles.clearButton}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons name="close-circle" size={18} color="#8e8e93" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        <ScrollView 
          style={{ flex: 1 }} 
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#007aff"
              colors={['#007aff']}
            />
          }
        >
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#007aff" />
              <Text style={styles.loadingText}>Đang tải dữ liệu...</Text>
            </View>
          ) : error ? (
            <View style={styles.errorContainer}>
              <Ionicons name="alert-circle-outline" size={64} color="#ff3b30" />
              <Text style={styles.errorTitle}>Có lỗi xảy ra</Text>
              <Text style={styles.errorMessage}>{error}</Text>
              <TouchableOpacity 
                onPress={() => user?.phone && fetchStoreCustomers(user.phone)}
                style={styles.retryButton}
              >
                <Text style={styles.retryButtonText}>Thử lại</Text>
              </TouchableOpacity>
            </View>
          ) : filteredStores.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons 
                name="storefront-outline" 
                size={64} 
                color="#c7c7cc" 
                style={styles.emptyStateIcon}
              />
              <Text style={styles.emptyStateTitle}>
                {query.trim() ? 'Không tìm thấy cửa hàng nào' : 'Bạn chưa có cửa hàng nào'}
              </Text>
              <Text style={styles.emptyStateMessage}>
                {query.trim() ? 'Thử tìm kiếm với từ khóa khác' : 'Hãy mua sắm tại các cửa hàng để tích điểm'}
              </Text>
            </View>
          ) : (
            filteredStores.map((store) => (
              <SimpleStoreCard
                key={store.id}
                id={store.id}
                title={store.title}
                subtitle={store.subtitle}
                loyaltyInfo={store.loyaltyInfo || {
                  currentPoints: 0,
                  totalEarnedPoints: 0,
                  totalUsedPoints: 0,
                  currentTier: 'Chưa xếp hạng'
                }}
                spendingInfo={store.spendingInfo || {
                  totalSpent: 0,
                  totalOrders: 0,
                  averageOrderValue: 0,
                  lastOrderDate: ''
                }}
                promotionInfo={store.promotionInfo || {
                  totalPromotionsUsed: 0,
                  totalDiscountReceived: 0
                }}
              />
            ))
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
