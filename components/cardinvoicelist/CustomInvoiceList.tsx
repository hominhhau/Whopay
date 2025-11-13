import { Ionicons } from "@expo/vector-icons";
import React, { useRef, useEffect } from "react";
import { StyleSheet, Text, TouchableOpacity, View, Animated } from "react-native";

interface CustomInvoiceListProps {
  icon?: keyof typeof Ionicons.glyphMap; // tên icon, ví dụ "receipt-outline"
  amount: string; // ví dụ: "34.000 VND"
  // Thông tin chi tiết
  storeName?: string; // Tên cửa hàng
  branchName?: string; // Tên chi nhánh
  orderDate?: string; // Ngày giờ mua (ISO string hoặc Date)
  onPress?: () => void; // sự kiện click
}

export default function CustomInvoiceList({
  icon = "receipt-outline",
  amount,
  storeName,
  branchName,
  orderDate,
  onPress,
}: CustomInvoiceListProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const translateXAnim = useRef(new Animated.Value(50)).current;

  // Helper functions
  const formatDateTime = (dateString?: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  useEffect(() => {
    // Staggered entrance animation
    Animated.sequence([
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(translateXAnim, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.98,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  return (
    <TouchableOpacity 
      onPress={onPress} 
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={0.8}
    >
      <Animated.View 
        style={[
          styles.container,
          {
            transform: [
              { scale: scaleAnim },
              { translateX: translateXAnim }
            ],
            opacity: opacityAnim,
          }
        ]}
      >
        <View style={styles.leftSection}>
          <Animated.View style={styles.iconWrapper}>
            <Ionicons name={icon} size={22} color="#007AFF" />
          </Animated.View>
          <View style={styles.textSection}>
            {/* Tên cửa hàng */}
            {storeName && (
              <Text style={styles.storeName}>
                {storeName}
              </Text>
            )}
            
            {/* Tên chi nhánh */}
            {branchName && (
              <Text style={styles.branchName}>
                {branchName}
              </Text>
            )}
            
            {/* Ngày giờ mua */}
            {orderDate && (
              <Text style={styles.orderDate}>
                {formatDateTime(orderDate)}
              </Text>
            )}
          </View>
        </View>
        <View style={styles.rightSection}>
          <Text style={styles.amount}>{amount}</Text>
          <Ionicons name="chevron-forward" size={16} color="#86868b" style={styles.chevron} />
        </View>
        
        {/* Glass overlay effect */}
        <View style={styles.glassOverlay} />
        
        {/* Subtle gradient overlay */}
        <View style={styles.gradientOverlay} />
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    borderRadius: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    marginVertical: 8,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.5)",
    // Glass effect
    backdropFilter: "blur(20px)",
  },
  leftSection: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  iconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(0, 122, 255, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
    shadowColor: "#007AFF",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  textSection: {
    flex: 1,
  },
  storeName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1d1d1f",
    letterSpacing: -0.3,
    marginBottom: 2,
  },
  branchName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1d1d1f",
    letterSpacing: -0.2,
    marginBottom: 4,
  },
  orderDate: {
    fontSize: 13,
    color: "#86868b",
    fontWeight: "500",
    marginBottom: 2,
  },
  rightSection: {
    flexDirection: "row",
    alignItems: "center",
  },
  amount: {
    fontSize: 16,
    fontWeight: "800",
    color: "#1d1d1f",
    letterSpacing: -0.4,
    marginRight: 8,
  },
  chevron: {
    marginLeft: 4,
  },
  glassOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
  },
  gradientOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 122, 255, 0.02)",
    borderRadius: 20,
  },
});
