import CustomInvoiceList from "@/components/cardinvoicelist/CustomInvoiceList";
import CustomInvoicePayment from "@/components/cardinvoicepayment/CustomInvoicePayment";
import DateRangePicker from "@/components/datepicker/DateRangePicker";
import StorePicker from "@/components/storepicker/StorePicker";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState, useEffect, useCallback } from "react";
import { SafeAreaView, ScrollView, Text, View, Image, RefreshControl, Alert, ActivityIndicator, TouchableOpacity } from "react-native";
import { useAuthStore } from "../../stores/authStore";
import { styles } from "../../style/invoice.styles";
import orderService, { type Order } from "../../services/orderService";

export default function InvoiceScreen() {
  const { user } = useAuthStore();
  const router = useRouter();
  
  // State cho API
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // State cho filter
  const [dateRange, setDateRange] = useState<{ startDate: Date; endDate: Date } | null>(null);

  const handlePress = (item: Order) => {
    router.push({
      pathname: "/detailinvoice/detailinvoice",
      params: { orderId: item._id }
    });
  };

  //State cho store picker
  const [selectedStore, setSelectedStore] = useState<string | null>(null);
  const [selectedStoreName, setSelectedStoreName] = useState<string>("");

  // Hàm gọi API
  const fetchOrders = useCallback(async (isRefresh = false) => {
    if (!user?.phone) {
      setError("Không tìm thấy số điện thoại người dùng");
      return;
    }

    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      const params: any = {
        phone: user.phone,
        page: 1,
        limit: 50,
        sortBy: 'orderDate',
        sortOrder: 'desc' as const,
      };

      if (selectedStore) {
        params.storeId = selectedStore;
      }

      if (dateRange) {
        // Format ngày thủ công để tránh vấn đề timezone
        const formatDate = (date: Date) => {
          const year = date.getFullYear();
          const month = String(date.getMonth() + 1).padStart(2, '0');
          const day = String(date.getDate()).padStart(2, '0');
          return `${year}-${month}-${day}`;
        };
        
        params.startDate = formatDate(dateRange.startDate);
        params.endDate = formatDate(dateRange.endDate);
        
        console.log('Date range selected:', {
          originalStart: dateRange.startDate,
          originalEnd: dateRange.endDate,
          formattedStart: params.startDate,
          formattedEnd: params.endDate
        });
      }

      const response = await orderService.getOrdersByCustomer(params);
      
      if (response.success && response.data) {
        setOrders(response.data.items || []);
      } else {
        setError(response.message || "Không thể tải danh sách đơn hàng");
      }
    } catch (err) {
      console.error('Error fetching orders:', err);
      setError("Có lỗi xảy ra khi tải dữ liệu");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user?.phone, selectedStore, dateRange]);

  // Hàm xử lý thay đổi ngày
  const handleDateChange = useCallback((startDate: Date, endDate: Date) => {
    setDateRange({ startDate, endDate });
  }, []);

  // Hàm refresh
  const onRefresh = useCallback(() => {
    fetchOrders(true);
  }, [fetchOrders]);

  // Load dữ liệu khi component mount
  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Load lại khi thay đổi filter
  useEffect(() => {
    if (dateRange) {
      fetchOrders();
    }
  }, [selectedStore]);

  // Hàm xử lý thay đổi cửa hàng
  const handleStoreChange = useCallback((storeId: string | null, storeName?: string) => {
    setSelectedStore(storeId);
    setSelectedStoreName(storeName || "");
  }, []);

  return (
    <SafeAreaView style={styles.container}>
    {/* Background Image */}
      <Image 
        source={require('../../assets/images/background.png')} 
        style={styles.backgroundImage}
        resizeMode="cover"
      />
      {/* Header với glass effect */}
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

      {/* Section: Thanh toán gần đây */}
      {/* <Text style={styles.sectionTitle}>Thanh toán gần đây</Text>
      <ScrollView
        horizontal={true}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20 }}
        style={{ flexGrow: 0, marginBottom: 20 }}
      >
        {invoiceData.map((invoice) => (
          <CustomInvoicePayment
            key={invoice.id}
            icon={invoice.icon}
            title={invoice.title}
            date={invoice.date}
            amount={invoice.amount}
          />
        ))}
      </ScrollView> */}

      {/* Section: Filter với glass effect */}
      <View style={styles.filterContainer}>
        <DateRangePicker onDateChange={handleDateChange} />
        <StorePicker
          selectedStore={selectedStore}
          onStoreChange={handleStoreChange}
          userPhone={user?.phone}
          placeholder="Chọn cửa hàng"
        />
      </View>

      {/* Section: Danh sách hóa đơn */}
      <View style={{flexDirection: 'row', alignItems: 'center', marginTop: 32, marginBottom: 8, marginHorizontal: 20}}>
        <Ionicons name="receipt-outline" size={28} color="#ff7875" />
        <Text style={[styles.sectionTitle, { marginLeft: 8, marginBottom: 0, marginTop: 0 }]}>Hóa đơn của bạn</Text>
      </View>
      
      {/* Loading state */}
      {loading && (
        <View style={{ padding: 20, alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={{ marginTop: 10, color: '#666' }}>Đang tải dữ liệu...</Text>
        </View>
      )}

      {/* Error state */}
      {error && (
        <View style={{ padding: 20, alignItems: 'center' }}>
          <Text style={{ color: '#FF3B30', textAlign: 'center', marginBottom: 10 }}>{error}</Text>
          <Text 
            style={{ color: '#007AFF', textDecorationLine: 'underline' }}
            onPress={() => fetchOrders()}
          >
            Thử lại
          </Text>
        </View>
      )}

      {/* Danh sách hóa đơn với pull-to-refresh */}
      <View style={styles.invoiceListWrapper}>
        <ScrollView 
          style={styles.invoiceListContainer}
          contentContainerStyle={styles.scrollContentContainer}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#007AFF']}
              tintColor="#007AFF"
              progressBackgroundColor="#FFFFFF"
              title="Kéo xuống để làm mới"
              titleColor="#007AFF"
            />
          }
          showsVerticalScrollIndicator={false}
          bounces={true}
          alwaysBounceVertical={true}
        >
          {orders.length === 0 && !loading && !error && (
            <View style={{ padding: 20, alignItems: 'center' }}>
              <Text style={{ color: '#666', textAlign: 'center' }}>
                Không có hóa đơn nào trong khoảng thời gian này
              </Text>
            </View>
          )}
          
          {orders.map((order) => (
            <CustomInvoiceList
              key={order._id}
              icon="receipt-outline"
              amount={`${order.totalAmount.toLocaleString('vi-VN')} VND`}
              storeName={order.storeId?.storeName}
              branchName={order.branchId?.branchName}
              orderDate={order.orderDate}
              onPress={() => handlePress(order)}
            />
          ))}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
