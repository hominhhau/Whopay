import CustomStoreCard from "@/components/cardstorepoint/CustomeStoreCard";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState, useEffect } from "react";
import { Dimensions, Image, SafeAreaView, ScrollView, Text, View, ActivityIndicator, RefreshControl, TouchableOpacity, Platform } from "react-native";
import { LineChart } from "react-native-chart-kit";
import DropDownPicker from "react-native-dropdown-picker";
import Barcode from "react-native-barcode-svg";
import { useRouter } from "expo-router";
import { useAuthStore } from "../../stores/authStore";
import { appUserService, SpendingStats, MonthlySpendingData } from "../../services/appUser";
import { styles } from "../../style/home.styles";


// Barcode value generator
const getBarcodeValue = (userCode: string) => {
  const paddedCode = String(userCode).padStart(4, '0');
  return `000000${paddedCode}`;
};

export default function HomeScreen() {
  const { user, isAuthenticated } = useAuthStore();
  const router = useRouter();
  const screenWidth = Dimensions.get("window").width;
  

  // State for spending stats
  const [spendingStats, setSpendingStats] = useState<SpendingStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  
  // State for monthly spending chart
  const [monthlySpending, setMonthlySpending] = useState<MonthlySpendingData[]>([]);
  const [chartLoading, setChartLoading] = useState(false);

  // Fetch spending stats (supports pull-to-refresh)
  const fetchSpendingStats = async (isPull: boolean = false) => {
    if (!user?._id) return;

    if (isPull) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const response = await appUserService.getUserSpendingStats(user._id);
      if (response.success && response.data) {
        setSpendingStats(response.data);
      } else {
        setError(response.message || 'Không thể tải thống kê chi tiêu');
      }
    } catch (err) {
      console.error('Error loading spending stats:', err);
      setError('Đã xảy ra lỗi khi tải thống kê chi tiêu');
    } finally {
      if (isPull) {
        setRefreshing(false);
      } else {
        setLoading(false);
      }
    }
  };

  // Fetch monthly spending stats for chart
  const fetchMonthlySpendingStats = async () => {
    if (!user?._id) return;

    setChartLoading(true);
    try {
      const response = await appUserService.getMonthlySpendingStats(user._id, 6);
      if (response.success && response.data) {
        setMonthlySpending(response.data);
      }
    } catch (err) {
      console.error('Error loading monthly spending stats:', err);
    } finally {
      setChartLoading(false);
    }
  };

  // Load on mount or when user changes
  useEffect(() => {
    fetchSpendingStats(false);
    fetchMonthlySpendingStats();
  }, [user?._id]);

  // InvoiceCard component
  const InvoiceCard = ({ invoice, onPress }: { invoice: any, onPress: () => void }) => (
    <TouchableOpacity onPress={onPress} style={styles.invoiceCard}>
      <View style={styles.invoiceCardContent}>
        <View style={styles.invoiceIconContainer}>
          <Ionicons name="receipt-outline" size={24} color="#ff7875" />
        </View>
        <View style={styles.invoiceDetails}>
          <Text style={styles.invoiceStoreName}>
            {invoice.storeName || `Hóa đơn #${invoice._id.slice(-6)}`}
          </Text>
          <Text style={styles.invoiceAmount}>
            {invoice.totalAmount.toLocaleString('vi-VN')} VND
          </Text>
          <Text style={styles.invoiceDate}>
            {new Date(invoice.orderDate).toLocaleDateString('vi-VN')} {new Date(invoice.orderDate).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
        <View style={styles.invoiceNavigation}>
          <Ionicons name="chevron-forward" size={16} color="#ccc" />
        </View>
      </View>
    </TouchableOpacity>
  );

  // Hàm chuyển đến trang chi tiết hóa đơn
  const navigateToInvoiceDetail = (invoice: any) => {
    router.push(`/detailinvoice/detailinvoice?orderId=${invoice._id}`);
  };

  // Render cards function for horizontal scroll
  const renderCards = () => {
    if (!spendingStats?.recentInvoices || spendingStats.recentInvoices.length === 0) {
      return <Text style={styles.noMoreCards}>Không còn hóa đơn nào.</Text>;
    }

    return spendingStats.recentInvoices.map((invoice) => (
      <InvoiceCard
        key={invoice._id}
        invoice={invoice}
        onPress={() => navigateToInvoiceDetail(invoice)}
      />
    ));
  };

  const stores = [
    {
      id: 1,
      icon: "storefront-outline" as const,
      title: "Cửa hàng Bamos",
      subtitle: "Điểm tích lũy: 150",
    },
    {
      id: 2,
      icon: "storefront-outline" as const,
      title: "Cửa hàng Symbol",
      subtitle: "Điểm tích lũy: 150",
    },
    {
      id: 3,
      icon: "storefront-outline" as const,
      title: "Cửa hàng Symbol",
      subtitle: "Điểm tích lũy: 150",
    },
    {
      id: 4,
      icon: "storefront-outline" as const,
      title: "Cửa hàng Symbol",
      subtitle: "Điểm tích lũy: 150",
    },
  ];

  // ✅ State cho dropdown
  const [open, setOpen] = useState(false);
  const [selectedStore, setSelectedStore] = useState(null);
  const [storeList, setStoreList] = useState([
    { label: "Tất cả", value: "all" },
    { label: "Bình Thạnh", value: "binhthanh" },
    { label: "Quận 1", value: "quan1" },
    { label: "Gò Vấp", value: "govap" },
  ]);

  // Prepare chart data from monthly spending
  const chartData = React.useMemo(() => {
    if (!monthlySpending || monthlySpending.length === 0) {
      return {
        labels: ["Tháng 01", "Tháng 02", "Tháng 03", "Tháng 04", "Tháng 05", "Tháng 06"],
        datasets: [
          {
            data: [0, 0, 0, 0, 0, 0],
            color: (opacity = 1) => `rgba(255, 120, 117, ${opacity})`,
            strokeWidth: 3,
          },
        ],
      };
    }

    // Format labels: "Tháng 01/2024" -> "T01/24" hoặc chỉ "Tháng 01"
    const labels = monthlySpending.map(item => {
      const monthNum = String(item.month).padStart(2, '0');
      return `T${monthNum}`;
    });

    // Convert totalSpending to millions for better display (divide by 1,000,000)
    // Or keep as is if you want to show full amount
    const data = monthlySpending.map(item => {
      // Chia cho 1000 để hiển thị theo nghìn VND (ví dụ: 50000 -> 50)
      return Math.round(item.totalSpending / 1000);
    });

    return {
      labels,
      datasets: [
        {
          data,
          color: (opacity = 1) => `rgba(255, 120, 117, ${opacity})`,
          strokeWidth: 3,
        },
      ],
    };
  }, [monthlySpending]);

  const chartConfig = {
    backgroundColor: "#ffffff",
    backgroundGradientFrom: "#ffffff",
    backgroundGradientTo: "#ffffff",
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(255, 120, 117, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: "6",
      strokeWidth: "2",
      stroke: "#ff7875",
    },
    fillShadowGradient: "#ffb3b3",
    fillShadowGradientOpacity: 0.3,
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Background Image */}
      <Image 
        source={require('../../assets/images/background.png')} 
        style={styles.backgroundImage}
        resizeMode="cover"
      />
      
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
      <ScrollView
        style={styles.bodyContainer}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled={true}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              fetchSpendingStats(true);
              fetchMonthlySpendingStats();
            }}
            colors={["#ff7875"]}
            tintColor="#ff7875"
          />
        }
      >
        <LinearGradient
          colors={["#1a1a1a", "#2d2d2d", "#404040", "#525252"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.platinumCardContainer}
        >
          {/* Platinum Card Design */}
          {isAuthenticated && user?.userCode ? (
            <View
              style={{
                flex: 1,
                padding: 24,
                justifyContent: "space-between",
              }}
            >
              {/* Header */}
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <View>
                  <Text style={{ color: "#ffffff", fontSize: 16, fontWeight: "600", letterSpacing: 0.5 }}>
                    WHO PAY
                  </Text>
                  <Text style={{ color: "#cccccc", fontSize: 12, marginTop: 2 }}>
                    MEMBER CARD
                  </Text>
                </View>
                <View style={{ 
                  backgroundColor: "rgba(255, 255, 255, 0.1)", 
                  paddingHorizontal: 12, 
                  paddingVertical: 6, 
                  borderRadius: 12 
                }}>
                  <Text style={{ color: "#ffffff", fontSize: 10, fontWeight: "500" }}>
                    THÀNH VIÊN
                  </Text>
                </View>
              </View>

              {/* Barcode Section */}
              <View style={{ alignItems: "center", marginVertical: 16 }}>
                
                <View style={{ 
                  backgroundColor: "#ffffff", 
                  // padding: 12, 
                  borderRadius: 12,
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.3,
                  shadowRadius: 8,
                  elevation: 8,
                }}>
                  <View style={{ 
                    width: 200, 
                    height: 70, 
                    backgroundColor: '#fff', 
                    justifyContent: 'center', 
                    alignItems: 'center',
                    borderWidth: 1,
                    borderColor: '#ddd',
                    paddingVertical: 8
                  }}>
                    {user.userCode ? (
                      <View style={{ alignItems: 'center' }}>
                       
                        <Barcode
                          value={getBarcodeValue(user.userCode)}
                          format="CODE128"
                          height={60}
                          lineColor="#000000"
                          backgroundColor="#ffffff"
                          singleBarWidth={2}
                          maxWidth={280}
                        />
                      
                      </View>
                    ) : (
                      <Text style={{ 
                        fontSize: 12, 
                        color: '#666',
                        textAlign: 'center'
                      }}>
                        Chưa có mã thành viên
                      </Text>
                    )}
                  </View>
                </View>
                
                <Text style={{ 
                  color: "#ffffff", 
                  fontSize: 14, 
                  marginTop: 12, 
                  fontWeight: "600",
                  letterSpacing: 1,
                  opacity: 0.9
                }}>
                  {user.userCode}
                </Text>
                <Text style={{ 
                  color: "#ffffff", 
                  fontSize: 12, 
                  fontWeight: "500", 
                  marginBottom: 12,
                  letterSpacing: 0.5,
                  opacity: 0.8
                }}>
                  Đưa mã cho nhân viên để tích, sử dụng điểm
                </Text>

              </View>

              {/* Footer */}
              {/* <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <Text style={{ color: "#cccccc", fontSize: 10, opacity: 0.7 }}>
                  {user.fullName || "Member"}
                </Text>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <View style={{ 
                    width: 4, 
                    height: 4, 
                    backgroundColor: "#ffffff", 
                    borderRadius: 2, 
                    marginRight: 4 
                  }} />
                  <Text style={{ color: "#ffffff", fontSize: 10, opacity: 0.7 }}>
                    ACTIVE
                  </Text>
                </View>
              </View> */}
            </View>
          ) : (
            <View
              style={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
                padding: 24,
              }}
            >
              <Text style={{ color: "#cccccc", fontSize: 16, opacity: 0.8 }}>
                Chưa có thông tin người dùng
              </Text>
            </View>
          )}
        </LinearGradient>

        {/* Dashboard with Images */}
        <View style={styles.dashboardContainer}>
          <View style={styles.imageCard}>
            {/* Left Image - All Price */}
            <View style={styles.imageWrapper}>
              <Image 
                source={require('../../assets/images/allprice.jpeg')} 
                style={styles.dashboardImage}
                resizeMode="cover"
              />
              <View style={styles.textOverlay}>
                <Text style={styles.overlayTextPrice}>
                  {loading ? (
                    <ActivityIndicator size="small" color="#000000" />
                  ) : (
                    spendingStats ? `${spendingStats.totalSpending.toLocaleString('vi-VN')} VND` : '0 VND'
                  )}
                </Text>
              </View>
              <Text style={styles.imageLabel}>Tổng chi tiêu trong tháng</Text>
            </View>

            {/* Right Image - All Invoice */}
            <View style={styles.imageWrapper}>
              <Image 
                source={require('../../assets/images/allinvoice.jpeg')} 
                style={styles.dashboardImage}
                resizeMode="cover"
              />
              <View style={styles.textOverlay}>
                <Text style={styles.overlayTextInvoice}>
                  {loading ? (
                    <ActivityIndicator size="small" color="#ffffff" />
                  ) : (
                    spendingStats ? spendingStats.invoiceCount : 0
                  )}
                </Text>
              </View>
              <Text style={styles.imageLabel}>Số hóa đơn</Text>
            </View>
          </View>
        </View>

        <View style={styles.recentInvoicesContainer}>
          <View style={styles.recentInvoicesHeader}>
            <Ionicons name="time-outline" size={24} color="#ff7875" />
            <Text style={styles.recentInvoicesTitle}>Hóa đơn gần đây</Text>
          </View>
          
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color="#ff7875" />
              <Text style={styles.loadingText}>Đang tải...</Text>
            </View>
          ) : error ? (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : spendingStats?.recentInvoices && spendingStats.recentInvoices.length > 0 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.invoiceScrollContainer}
              style={styles.invoiceScrollView}
            >
              {renderCards()}
            </ScrollView>
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>Chưa có hóa đơn nào</Text>
            </View>
          )}
        </View>

        {/* <View style={styles.glassCard}>
          <View style={{flexDirection: 'row', alignItems: 'center', marginBottom: 16}}>
            <Ionicons name="gift-outline" size={24} color="#FF9500" />
            <Text style={[styles.title, {marginLeft: 8, marginBottom: 0}]}>Khuyến mãi nổi bật</Text>
          </View>
          <Text style={{ color: "#666", fontSize: 16 }}>Get danh sách khuyến mãi lên ở đây</Text>
        </View> */}
        <View style={styles.chart}>
          <View style={styles.chartHeader}>
            <View style={{flexDirection: 'row', alignItems: 'center'}}>
              <Ionicons name="trending-up-outline" size={24} color="#34C759" />
              <Text style={[styles.title, {marginLeft: 8, marginBottom: 0}]}>Theo dõi chi tiêu</Text>
            </View>
           
          </View>

          <View style={styles.chartContainer}>
            {chartLoading ? (
              <View style={{ height: 200, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="small" color="#ff7875" />
                <Text style={{ marginTop: 8, color: "#666", fontSize: 14 }}>Đang tải dữ liệu...</Text>
              </View>
            ) : (
              <LineChart
                data={chartData}
                width={screenWidth - 60}
                height={200}
                chartConfig={chartConfig}
                bezier
                style={{
                  marginVertical: 8,
                  borderRadius: 16,
                  alignSelf: "center",
                }}
                yAxisLabel=""
                yAxisSuffix="k"
              />
            )}
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}
