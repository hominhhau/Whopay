import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

interface LoyaltyInfo {
  currentPoints: number;
  totalEarnedPoints: number;
  totalUsedPoints: number;
  currentTier: string;
}

interface SpendingInfo {
  totalSpent: number;
  totalOrders: number;
  averageOrderValue: number;
  lastOrderDate: string;
}

interface PromotionInfo {
  totalPromotionsUsed: number;
  totalDiscountReceived: number;
}

interface DetailedStoreCardProps {
  id: string;
  title: string;
  subtitle: string;
  loyaltyInfo: LoyaltyInfo;
  spendingInfo: SpendingInfo;
  promotionInfo: PromotionInfo;
}

export default function DetailedStoreCard({
  id,
  title,
  subtitle,
  loyaltyInfo,
  spendingInfo,
  promotionInfo,
}: DetailedStoreCardProps) {
  const router = useRouter();

  const handleCardPress = () => {
    router.push({
      pathname: '/detailpoint/detailpoint',
      params: { 
        storeCustomerId: id,
        storeName: title 
      }
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'Chưa có';
    return new Date(dateString).toLocaleDateString('vi-VN');
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={handleCardPress}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Ionicons name="storefront-outline" size={24} color="#007AFF" />
          <View style={styles.textContainer}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#666" />
      </View>

      {/* Quick Info Row */}
      <View style={styles.quickInfoContainer}>
        <View style={styles.quickInfoItem}>
          <Text style={styles.quickInfoLabel}>Điểm</Text>
          <Text style={styles.quickInfoValue}>{loyaltyInfo.currentPoints.toLocaleString()}</Text>
        </View>
        <View style={styles.quickInfoItem}>
          <Text style={styles.quickInfoLabel}>Đơn hàng</Text>
          <Text style={styles.quickInfoValue}>{spendingInfo.totalOrders}</Text>
        </View>
        <View style={styles.quickInfoItem}>
          <Text style={styles.quickInfoLabel}>Tiết kiệm</Text>
          <Text style={styles.quickInfoValue}>{formatCurrency(promotionInfo.totalDiscountReceived)}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingBottom: 12,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  textContainer: {
    marginLeft: 12,
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
  },
  quickInfoContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  quickInfoItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  quickInfoLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  quickInfoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
});
