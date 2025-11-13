import { Ionicons } from "@expo/vector-icons";
import { useRouter, useLocalSearchParams } from "expo-router";
import React, { useState, useEffect } from "react";
import {
  SafeAreaView,
  ScrollView,
  Text,
  View,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { styles } from "./detailpromotion.styles";
import promotionService, { Promotion } from "@/services/promotionService";

export default function DetailPromotionScreen() {
  const router = useRouter();
  const { promotionId } = useLocalSearchParams<{ promotionId: string }>();
  const [promotion, setPromotion] = useState<Promotion | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (promotionId) {
      loadPromotionDetails();
    }
  }, [promotionId]);

  const loadPromotionDetails = async () => {
    if (!promotionId) return;

    try {
      setLoading(true);
      setError(null);

      const response = await promotionService.getPromotionById(promotionId);

      if (response.success && response.data) {
        setPromotion(response.data);
      } else {
        setError(response.message || "Không thể tải chi tiết khuyến mãi");
        Alert.alert("Lỗi", response.message || "Không thể tải chi tiết khuyến mãi");
      }
    } catch (err: any) {
      console.error("Error loading promotion details:", err);
      setError("Có lỗi xảy ra khi tải dữ liệu");
      Alert.alert("Lỗi", "Có lỗi xảy ra khi tải dữ liệu");
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatPromotionType = (type: string) => {
    switch (type) {
      case "percentage_discount":
        return "Giảm giá phần trăm";
      case "fixed_discount":
        return "Giảm giá cố định";
      case "product_discount":
        return "Giảm giá sản phẩm";
      case "category_discount":
        return "Giảm giá danh mục";
      case "points_to_discount":
        return "Đổi điểm lấy giảm giá";
      default:
        return "Khuyến mãi";
    }
  };

  const formatPromotionValue = (promotion: Promotion) => {
    const { type, value, value_unit } = promotion.config || {};
    if (type === "percentage_discount" && value) {
      return `Giảm ${value}%`;
    } else if (type === "fixed_discount" && value) {
      return `Giảm ${formatCurrency(value)}`;
    } else if (type === "points_to_discount" && promotion.config.points_to_discount) {
      const pts = promotion.config.points_to_discount.points_required || 0;
      const discount = promotion.config.points_to_discount.discount_percentage || 0;
      return `Đổi ${pts} điểm → Giảm ${discount}%`;
    }
    return "Khuyến mãi đặc biệt";
  };

  const isPromotionActive = () => {
    if (!promotion) return false;
    const now = new Date();
    const startTime = new Date(promotion.startTime);
    const endTime = new Date(promotion.endTime);
    return promotion.isActive && now >= startTime && now <= endTime;
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <Image
          source={require("../../assets/images/background.png")}
          style={styles.backgroundImage}
          resizeMode="cover"
        />
        <View style={styles.headerContainer}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color="#1d1d1f" />
          </TouchableOpacity>
          <Text style={styles.titleHeader}>Chi tiết khuyến mãi</Text>
          <View style={styles.placeholder} />
        </View>
        <View style={[styles.bodyContainer, { justifyContent: "center", alignItems: "center" }]}>
          <ActivityIndicator size="large" color="#ff7875" />
        </View>
      </SafeAreaView>
    );
  }

  if (error || !promotion) {
    return (
      <SafeAreaView style={styles.container}>
        <Image
          source={require("../../assets/images/background.png")}
          style={styles.backgroundImage}
          resizeMode="cover"
        />
        <View style={styles.headerContainer}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color="#1d1d1f" />
          </TouchableOpacity>
          <Text style={styles.titleHeader}>Chi tiết khuyến mãi</Text>
          <View style={styles.placeholder} />
        </View>
        <View style={[styles.bodyContainer, { justifyContent: "center", alignItems: "center", padding: 20 }]}>
          <Ionicons name="alert-circle-outline" size={64} color="#ff7875" />
          <Text style={[styles.errorText, { marginTop: 16 }]}>{error || "Không tìm thấy khuyến mãi"}</Text>
          <TouchableOpacity
            onPress={loadPromotionDetails}
            style={styles.retryButton}
          >
            <Text style={styles.retryButtonText}>Thử lại</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Image
        source={require("../../assets/images/background.png")}
        style={styles.backgroundImage}
        resizeMode="cover"
      />

      <View style={styles.headerContainer}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="#1d1d1f" />
        </TouchableOpacity>
        <Text style={styles.titleHeader}>Chi tiết khuyến mãi</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        style={styles.bodyContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.promotionCard}>
          <View style={styles.promotionHeader}>
            <View style={styles.iconContainer}>
              <Ionicons name="gift" size={32} color="#FF9500" />
            </View>
            <View style={styles.promotionInfo}>
              <View style={styles.titleRow}>
                <Text style={styles.promotionName}>{promotion.name}</Text>
                {isPromotionActive() && (
                  <View style={styles.activeBadge}>
                    <Text style={styles.activeBadgeText}>Đang áp dụng</Text>
                  </View>
                )}
              </View>
              {promotion.description && (
                <Text style={styles.promotionDescription}>{promotion.description}</Text>
              )}
            </View>
          </View>

          <View style={styles.valueContainer}>
            <Text style={styles.valueText}>{formatPromotionValue(promotion)}</Text>
          </View>

          {promotion.code && (
            <View style={styles.codeContainer}>
              <Text style={styles.codeLabel}>Mã khuyến mãi:</Text>
              <Text style={styles.codeText}>{promotion.code}</Text>
            </View>
          )}

          <View style={styles.detailsContainer}>
            <View style={styles.detailRow}>
              <Ionicons name="pricetag-outline" size={20} color="#8e8e93" />
              <Text style={styles.detailLabel}>Loại khuyến mãi:</Text>
              <Text style={styles.detailValue}>
                {formatPromotionType(promotion.config?.type || "")}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <Ionicons name="calendar-outline" size={20} color="#8e8e93" />
              <Text style={styles.detailLabel}>Bắt đầu:</Text>
              <Text style={styles.detailValue}>{formatDate(promotion.startTime)}</Text>
            </View>

            <View style={styles.detailRow}>
              <Ionicons name="calendar-outline" size={20} color="#8e8e93" />
              <Text style={styles.detailLabel}>Kết thúc:</Text>
              <Text style={styles.detailValue}>{formatDate(promotion.endTime)}</Text>
            </View>

            {promotion.isAutomatic && (
              <View style={styles.detailRow}>
                <Ionicons name="flash-outline" size={20} color="#8e8e93" />
                <Text style={styles.detailLabel}>Tự động áp dụng</Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

