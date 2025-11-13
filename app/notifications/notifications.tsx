import { Ionicons } from "@expo/vector-icons";
import { useRouter, useFocusEffect } from "expo-router";
import React, { useState, useCallback, useEffect } from "react";
import {
  SafeAreaView,
  ScrollView,
  Text,
  View,
  Image,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { styles } from "./notifications.styles";
import { useAuthStore } from "@/stores/authStore";
import notificationService, { Notification } from "@/services/notificationService";
import { notificationEventEmitter } from "@/utils/notificationEventEmitter";

export default function NotificationsScreen() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load notifications from API
  const loadNotifications = useCallback(async () => {
    if (!isAuthenticated || !user?._id) {
      setLoading(false);
      return;
    }

    try {
      setError(null);
      const response = await notificationService.getNotifications({
        page: 1,
        limit: 100, // Load nhiều để hiển thị đầy đủ
        sortBy: "createdAt",
        sortOrder: "desc",
      });

      if (response.success && response.data) {
        const notificationData = response.data as { items: Notification[] };
        setNotifications(notificationData.items || []);
      } else {
        throw new Error(response.message || "Không thể tải thông báo");
      }
    } catch (err: any) {
      console.error("Error loading notifications:", err);
      setError(err.message || "Đã xảy ra lỗi khi tải thông báo");
      setNotifications([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [isAuthenticated, user?._id]);

  // Load notifications on mount
  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  // Reload notifications when screen is focused (user navigates back to this screen)
  useFocusEffect(
    useCallback(() => {
      // Reload notifications when screen comes into focus
      loadNotifications();
    }, [loadNotifications])
  );

  // Listen for notification events (when new notification is received)
  useEffect(() => {
    const unsubscribe = notificationEventEmitter.subscribe(() => {
      // Reload notifications when new notification is received
      console.log('🔄 Reloading notifications due to new notification event');
      loadNotifications();
    });

    return () => {
      unsubscribe();
    };
  }, [loadNotifications]);

  // Handle refresh
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadNotifications();
  }, [loadNotifications]);

  // Handle notification press
  const handleNotificationPress = (notification: Notification) => {
    if (notification.type === "invoice" && notification.orderId) {
      // orderId có thể là string hoặc object (populated)
      const orderId = typeof notification.orderId === 'string' 
        ? notification.orderId 
        : notification.orderId._id;
      router.push({
        pathname: "/detailinvoice/detailinvoice",
        params: { orderId },
      });
    } else if (notification.type === "promotion" && notification.promotionId) {
      // Điều hướng đến trang chi tiết khuyến mãi
      const promotionId = typeof notification.promotionId === 'string'
        ? notification.promotionId
        : notification.promotionId._id;
      if (promotionId) {
        router.push({
          pathname: "/detailpromotion/detailpromotion",
          params: { promotionId },
        });
      }
    }
  };

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return "Hôm nay";
    } else if (diffDays === 1) {
      return "Hôm qua";
    } else if (diffDays < 7) {
      return `${diffDays} ngày trước`;
    } else {
      return date.toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
    }
  };

  // Group notifications by date
  const groupedNotifications = notifications.reduce((acc, notif) => {
    // Sử dụng createdAt từ backend
    const dateString = notif.createdAt || new Date().toISOString();
    const dateKey = formatDate(dateString);
    if (!acc[dateKey]) {
      acc[dateKey] = [];
    }
    acc[dateKey].push(notif);
    return acc;
  }, {} as Record<string, Notification[]>);

  // Show loading state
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
          <Text style={styles.titleHeader}>Thông báo</Text>
          <View style={styles.placeholder} />
        </View>
        <View style={[styles.bodyContainer, { justifyContent: "center", alignItems: "center" }]}>
          <ActivityIndicator size="large" color="#ff7875" />
        </View>
      </SafeAreaView>
    );
  }

  // Show error state
  if (error && notifications.length === 0) {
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
          <Text style={styles.titleHeader}>Thông báo</Text>
          <View style={styles.placeholder} />
        </View>
        <View style={[styles.bodyContainer, { justifyContent: "center", alignItems: "center", padding: 20 }]}>
          <Ionicons name="alert-circle-outline" size={64} color="#ff7875" />
          <Text style={[styles.emptyStateTitle, { marginTop: 16 }]}>{error}</Text>
          <TouchableOpacity
            onPress={loadNotifications}
            style={{
              marginTop: 16,
              paddingHorizontal: 24,
              paddingVertical: 12,
              backgroundColor: "#ff7875",
              borderRadius: 8,
            }}
          >
            <Text style={{ color: "#fff", fontWeight: "600" }}>Thử lại</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Background Image */}
      <Image
        source={require("../../assets/images/background.png")}
        style={styles.backgroundImage}
        resizeMode="cover"
      />

      {/* Header */}
      <View style={styles.headerContainer}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="#1d1d1f" />
        </TouchableOpacity>
        <Text style={styles.titleHeader}>Thông báo</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Body */}
      <ScrollView
        style={styles.bodyContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#ff7875"
            colors={["#ff7875"]}
          />
        }
      >
        {notifications.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons
              name="notifications-off-outline"
              size={64}
              color="#c7c7cc"
            />
            <Text style={styles.emptyStateTitle}>Chưa có thông báo nào</Text>
            <Text style={styles.emptyStateMessage}>
              Thông báo về hóa đơn mới và khuyến mãi sẽ hiển thị ở đây
            </Text>
          </View>
        ) : (
          Object.entries(groupedNotifications).map(([dateKey, dateNotifications]) => (
            <View key={dateKey} style={styles.dateGroup}>
              <Text style={styles.dateHeader}>{dateKey}</Text>
              {dateNotifications.map((notification) => (
                <TouchableOpacity
                  key={notification._id}
                  style={styles.notificationCard}
                  onPress={() => handleNotificationPress(notification)}
                  activeOpacity={0.7}
                >
                  <View
                    style={[
                      styles.iconContainer,
                      notification.type === "invoice"
                        ? styles.invoiceIconContainer
                        : styles.promotionIconContainer,
                    ]}
                  >
                    <Ionicons
                      name={
                        notification.type === "invoice"
                          ? "receipt-outline"
                          : "gift-outline"
                      }
                      size={24}
                      color={
                        notification.type === "invoice" ? "#ff7875" : "#FF9500"
                      }
                    />
                  </View>
                  <View style={styles.notificationContent}>
                    <Text style={styles.notificationTitle}>
                      {notification.title}
                    </Text>
                    <Text style={styles.notificationText} numberOfLines={2}>
                      {notification.content}
                    </Text>
                    <Text style={styles.notificationTime}>
                      {new Date(notification.createdAt || new Date()).toLocaleTimeString(
                        "vi-VN",
                        {
                          hour: "2-digit",
                          minute: "2-digit",
                        }
                      )}
                    </Text>
                  </View>
                  <Ionicons
                    name="chevron-forward"
                    size={20}
                    color="#c7c7cc"
                  />
                </TouchableOpacity>
              ))}
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}


