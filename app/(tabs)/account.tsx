import CustomCardProfile from "@/components/cardprofile/CustomCardProfile";
import HighchartsPie from "@/components/charts/HighchartsPie";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "expo-router";
import { Alert, Image, RefreshControl, SafeAreaView, ScrollView, Text, View, TouchableOpacity } from "react-native";
import { useAuthStore } from "../../stores/authStore";
import { styles } from "../../style/account.styles";
import { aiSpendingAnalysisService, DEFAULT_CATEGORY_COLORS, type AISpendingAnalysisResponse } from "@/services/aiSpendingAnalysis";

export default function AccountScreen() {
  const { user, clearAllAuthData } = useAuthStore();
  const router = useRouter();

   const handleLogout = () => {
    Alert.alert(
      "Xác nhận đăng xuất",
      "Bạn có chắc chắn muốn đăng xuất không?",
      [
        { text: "Hủy", style: "cancel" },
        {
          text: "Đăng xuất",
          style: "destructive",
          onPress: async () => {
            try {
              // Xóa hoàn toàn thông tin user khỏi AsyncStorage
              await clearAllAuthData();

              // Chuyển về trang welcome
              router.replace("/welcome");
              
              console.log("Đăng xuất thành công, đã xóa tất cả thông tin user");
            } catch (error) {
              console.error("Lỗi khi đăng xuất:", error);
              Alert.alert("Lỗi", "Có lỗi xảy ra khi đăng xuất, vui lòng thử lại");
            }
          },
        },
      ]
    );
  };

  // AI analysis state
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AISpendingAnalysisResponse["data"] | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Function để load AI analysis data (có thể dùng lại cho refresh)
  const loadAnalysisData = async () => {
    try {
      setAiLoading(true);
      setAiError(null);
      const res = await aiSpendingAnalysisService.getAnalysis();
      if (res.success && res.data) {
        setAnalysis(res.data as any);
      } else {
        setAiError(res.message || "Không thể tải phân tích AI");
      }
    } catch (e: any) {
      console.error("AI analysis error:", e);
      setAiError("Không thể tải phân tích AI");
    } finally {
      setAiLoading(false);
    }
  };

  useEffect(() => {
    loadAnalysisData();
  }, []);

  // Handle pull-to-refresh
  const onRefresh = async () => {
    setRefreshing(true);
    await loadAnalysisData();
    setRefreshing(false);
  };

  const pieChartData = useMemo(() => {
    const categories = analysis?.categories || [];
    return categories.map((item) => ({
      name: item.name,
      y: item.value,
      color: item.color || DEFAULT_CATEGORY_COLORS[item.name] || "#cccccc",
    }));
  }, [analysis]);

  const totalCategorySpending = useMemo(() => {
    const categories = analysis?.categories || [];
    return categories.reduce((sum, item) => sum + (item.value || 0), 0);
  }, [analysis]);

  const menuItems = [
    { 
      title: "Chỉnh sửa thông tin", 
      icon: "create-outline", 
      onPress: () => router.push("/profile/editprofile/editprofile")
    },
    { 
      title: "Đổi mật khẩu", 
      icon: "lock-closed-outline", 
      onPress: () => router.push("/profile/changepassword/changepassword")
    },
    { 
      title: "Hỗ trợ và liên hệ", 
      icon: "chatbubble-ellipses-outline", 
      onPress: () => router.push("/profile/supportandcontact/supportandcontact")
    },
    { 
      title: "Đăng xuất", 
      icon: "log-out-outline", 
      onPress: handleLogout
    },
  ]

  return (
      <SafeAreaView style={styles.container}>
      <Image 
        source={require("../../assets/images/background.png")} 
        style={styles.backgroundImage}
        resizeMode="cover"
      />
      <ScrollView 
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#007AFF"
            colors={["#007AFF"]}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <View style={styles.avatarWrapper}>
              <Image
                source={
                  user?.avatar 
                    ? { uri: user.avatar } 
                    : require("../../assets/images/avatar_default.jpg")
                }
                style={styles.avatar}
              />
            </View>
            <View style={styles.userInfoContainer}>
              <Text style={styles.username}>{user?.fullName || "Username"}</Text>
              <Text style={styles.userPhone}>{user?.phone || ""}</Text>
            </View>
            <TouchableOpacity 
              style={styles.notificationIcon}
              onPress={() => router.push("/notifications/notifications")}
            >
              <Ionicons name="notifications-outline" size={24} color="#ff7875" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Body */}
        <View style={styles.body}>
          {/* AI Spending Analysis */}
          <View style={styles.aiAnalysisCard}>
            <View style={styles.aiInsightHeader}>
              <View style={styles.aiIconContainer}>
                <Ionicons name="sparkles" size={20} color="#ffffff" />
              </View>
              <View style={styles.aiTitleContainer}>
                <Text style={styles.aiInsightTitle}>Phân tích chi tiêu với AI</Text>
                <Text style={styles.aiInsightSubtitle}>Thông minh • Cá nhân hóa</Text>
              </View>
            </View>
            
            <View style={styles.chartWrapper}>
              {aiLoading ? (
                <Text style={{ color: "#8e8e93", fontSize: 12 }}>Đang phân tích...</Text>
              ) : aiError ? (
                <Text style={{ color: "#FF3B30", fontSize: 12 }}>{aiError}</Text>
              ) : (
                <HighchartsPie
                  data={pieChartData}
                  total={totalCategorySpending}
                  title=""
                  height={260}
                />
              )}
            </View>
            
            <View style={styles.aiSummaryBox}>
              <Text style={styles.aiSummaryLabel}>Tổng quan</Text>
              <Text style={styles.aiSummaryText}>
                {analysis
                  ? <>Tổng chi tháng này: <Text style={styles.aiSummaryHighlight}>{analysis.summary.totalSpending.toLocaleString('vi-VN')} VND</Text>. Phân tích dựa trên các sản phẩm đã mua:</>
                  : "Tổng quan sẽ hiển thị sau khi có dữ liệu"}
              </Text>
            </View>

            <View style={styles.aiSuggestionList}>
              {analysis ? (
                analysis.suggestions.map((sug, idx) => {
                  const cardStyle =
                    sug.cardColor === "red"
                      ? styles.aiSuggestionCardRed
                      : sug.cardColor === "green"
                      ? styles.aiSuggestionCardGreen
                      : styles.aiSuggestionCardBlue;
                  const iconBgStyle =
                    sug.cardColor === "red"
                      ? styles.aiSuggestionIconRed
                      : sug.cardColor === "green"
                      ? styles.aiSuggestionIconGreen
                      : styles.aiSuggestionIconBlue;
                  return (
                    <View key={idx} style={[styles.aiSuggestionCard, cardStyle]}>
                      <View style={[styles.aiSuggestionIconContainer, iconBgStyle]}>
                        <Ionicons name={sug.icon as any} size={16} color={sug.iconColor || "#5856D6"} />
                      </View>
                      <View style={styles.aiSuggestionContent}>
                        <Text style={styles.aiSuggestionCategory}>{sug.categoryName}</Text>
                        <Text style={styles.aiSuggestionText}>
                          {sug.message}
                        </Text>
                      </View>
                    </View>
                  );
                })
              ) : null}
            </View>
          </View>

          {/* Menu Items */}
          {menuItems.map((item, index) => (
            <CustomCardProfile
              key={index}
              title={item.title}
              icon={item.icon as any}
              onPress={item.onPress}
            />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
