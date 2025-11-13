import { Ionicons } from "@expo/vector-icons";
import React, { useRef, useEffect } from "react";
import { StyleSheet, Text, View, Animated, TouchableOpacity } from "react-native";

interface CustomInvoicePaymentProps {
  icon?: keyof typeof Ionicons.glyphMap; // tên icon, ví dụ "receipt-outline"
  title: string;
  date: string;
  amount: string;
  onPress?: () => void;
}

export default function CustomInvoicePayment({
  icon = "receipt-outline",
  title,
  date,
  amount,
  onPress,
}: CustomInvoicePaymentProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    // Entrance animation
    Animated.timing(opacityAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, []);

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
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
      activeOpacity={0.9}
    >
      <Animated.View 
        style={[
          styles.container,
          {
            transform: [{ scale: scaleAnim }],
            opacity: opacityAnim,
          }
        ]}
      >
        <Animated.View style={styles.iconWrapper}>
          <Ionicons name={icon} size={24} color="#007AFF" />
        </Animated.View>

        <Text style={styles.title}>{title}</Text>
        <Text style={styles.date}>{date}</Text>
        <Text style={styles.amount}>{amount}</Text>
        
        {/* Glass overlay effect */}
        <View style={styles.glassOverlay} />
        
        {/* Shimmer effect */}
        <Animated.View style={styles.shimmer} />
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 160,
    height: 160,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    borderRadius: 24,
    padding: 20,
    marginRight: 16,
    position: "relative",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 12,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.5)",
    // Glass effect
    backdropFilter: "blur(20px)",
  },
  iconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(0, 122, 255, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
    shadowColor: "#007AFF",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1d1d1f",
    letterSpacing: -0.3,
    marginBottom: 4,
  },
  date: {
    fontSize: 13,
    color: "#86868b",
    marginBottom: 8,
    fontWeight: "500",
  },
  amount: {
    fontSize: 18,
    fontWeight: "800",
    color: "#1d1d1f",
    letterSpacing: -0.5,
  },
  glassOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
  },
  shimmer: {
    position: "absolute",
    top: 0,
    left: "-100%",
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    borderRadius: 24,
  },
});
