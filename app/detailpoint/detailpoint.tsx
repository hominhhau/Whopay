import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAuthStore } from '../../stores/authStore';
import storeCustomerService, { type StoreCustomer } from '@/services/storeCustomerService';
import promotionService, { type Promotion } from '@/services/promotionService';
import { styles } from './detailpoint.styles';

export default function DetailPointScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { storeCustomerId, storeName } = useLocalSearchParams();
  const [storeCustomer, setStoreCustomer] = useState<StoreCustomer | null>(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Tab state
  const [activeTab, setActiveTab] = useState<'points' | 'promotions'>('points');
  
  // Promotions state
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [promotionsLoading, setPromotionsLoading] = useState(false);
  const [promotionsError, setPromotionsError] = useState<string | null>(null);

  // Fetch store customer details
  const fetchStoreCustomerDetails = async (isRefresh: boolean = false) => {
    if (!user?.phone) {
      setError('Không tìm thấy thông tin người dùng');
      return;
    }

    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const response = await storeCustomerService.getAllStoreCustomersByPhone({ phone: user.phone });
      if (response.success && response.data) {
        const customer = response.data.find(c => c._id === storeCustomerId);
        if (customer) {
          setStoreCustomer(customer);
        } else {
          setError('Không tìm thấy thông tin khách hàng');
        }
      } else {
        setError(response.message || 'Có lỗi xảy ra khi tải dữ liệu');
      }
    } catch (err) {
      console.error('Error fetching store customer details:', err);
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
    await fetchStoreCustomerDetails(true);
  };

  // Fetch promotions for the store
  const fetchPromotions = async () => {
    if (!storeCustomer?.storeId?._id) return;

    setPromotionsLoading(true);
    setPromotionsError(null);

    try {
      const response = await promotionService.getPromotions({
        storeId: storeCustomer.storeId._id,
        isActive: true,
        showToAppUsers: true, // Chỉ lấy khuyến mãi được hiển thị cho app user
        limit: 50,
        sortBy: 'createdAt',
        sortOrder: 'desc',
      });

      if (response.success && response.data) {
        const items = Array.isArray(response.data.items) 
          ? response.data.items 
          : Array.isArray(response.data) 
          ? response.data 
          : [];
        setPromotions(items);
      } else {
        setPromotionsError(response.message || 'Không thể tải danh sách khuyến mãi');
      }
    } catch (err) {
      console.error('Error fetching promotions:', err);
      setPromotionsError('Không thể kết nối đến server');
    } finally {
      setPromotionsLoading(false);
    }
  };

  useEffect(() => {
    fetchStoreCustomerDetails();
  }, [storeCustomerId, user?.phone]);

  useEffect(() => {
    if (activeTab === 'promotions' && storeCustomer?.storeId?._id) {
      fetchPromotions();
    }
  }, [activeTab, storeCustomer?.storeId?._id]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'Chưa có';
    
    const date = new Date(dateString);
    
    // Format time: HH:MM
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const time = `${hours}:${minutes}`;
    
    // Format date: DD/MM/YYYY
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    const dateFormatted = `${day}/${month}/${year}`;
    
    return `${time} - ${dateFormatted}`;
  };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'Bronze': return '#CD7F32';
      case 'Silver': return '#C0C0C0';
      case 'Gold': return '#FFD700';
      case 'Platinum': return '#E5E4E2';
      case 'Diamond': return '#B9F2FF';
       default: return '#ff6d6d';
    }
  };

  const getTierIcon = (tier: string) => {
    switch (tier) {
      case 'Bronze': return 'medal-outline';
      case 'Silver': return 'trophy-outline';
      case 'Gold': return 'star-outline';
      case 'Platinum': return 'diamond-outline';
      case 'Diamond': return 'sparkles-outline';
      default: return 'person-outline';
    }
  };

  const formatPromotionType = (type: string) => {
    switch (type) {
      case 'percentage_discount': return 'Giảm giá %';
      case 'fixed_discount': return 'Giảm giá cố định';
      case 'product_discount': return 'Giảm giá sản phẩm';
      case 'category_discount': return 'Giảm giá danh mục';
      case 'points_to_discount': return 'Đổi điểm lấy giảm giá';
      default: return 'Khuyến mãi';
    }
  };

  const formatPromotionValue = (promotion: Promotion) => {
    const { type, value, value_unit } = promotion.config || {};
    if (type === 'percentage_discount' && value) {
      return `Giảm ${value}%`;
    } else if (type === 'fixed_discount' && value) {
      return `Giảm ${formatCurrency(value)}`;
    } else if (type === 'points_to_discount' && promotion.config.points_to_discount) {
      const pts = promotion.config.points_to_discount.points_required || 0;
      const discount = promotion.config.points_to_discount.discount_percentage || 0;
      return `Đổi ${pts} điểm → Giảm ${discount}%`;
    }
    return 'Khuyến mãi đặc biệt';
  };

  const formatPromotionDate = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const isPromotionActive = (promotion: Promotion) => {
    const now = new Date();
    const startTime = new Date(promotion.startTime);
    const endTime = new Date(promotion.endTime);
    return promotion.isActive && now >= startTime && now <= endTime;
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#1d1d1f" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Chi tiết cửa hàng</Text>
          <View style={styles.headerRight} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007aff" />
          <Text style={styles.loadingText}>Đang tải dữ liệu...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !storeCustomer) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#1d1d1f" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Chi tiết điểm tích lũy</Text>
          <View style={styles.headerRight} />
        </View>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={64} color="#ff3b30" />
          <Text style={styles.errorTitle}>Có lỗi xảy ra</Text>
          <Text style={styles.errorMessage}>{error || 'Không tìm thấy dữ liệu'}</Text>
          <TouchableOpacity onPress={() => fetchStoreCustomerDetails()} style={styles.retryButton}>
            <Text style={styles.retryButtonText}>Thử lại</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Render Points Tab Content
  const renderPointsTab = () => (
    <ScrollView 
      style={styles.content} 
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
        {/* Store Info Card */}
        <View style={styles.storeCard}>
          <View style={styles.storeHeader}>
             <Ionicons name="storefront" size={32} color="#ff6d6d" />
            <View style={styles.storeInfo}>
              <Text style={styles.storeName}>{storeCustomer.storeId.storeName}</Text>
            </View>
          </View>
        </View>

        {/* Loyalty Points Summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.cardTitle}>Tổng quan điểm tích lũy</Text>
          <View style={styles.pointsContainer}>
            <View style={styles.pointsItem}>
              <Text style={styles.pointsLabel}>Điểm hiện tại</Text>
              <Text style={styles.pointsValue}>{storeCustomer.loyaltyInfo.currentPoints.toLocaleString()}</Text>
            </View>
            <View style={styles.pointsItem}>
              <Text style={styles.pointsLabel}>Tổng điểm đã tích</Text>
              <Text style={styles.pointsValue}>{storeCustomer.loyaltyInfo.totalEarnedPoints.toLocaleString()}</Text>
            </View>
          </View>
          <View style={styles.pointsItem}>
            <Text style={styles.pointsLabel}>Điểm đã sử dụng</Text>
            <Text style={styles.pointsValue}>{storeCustomer.loyaltyInfo.totalUsedPoints.toLocaleString()}</Text>
          </View>
        </View>

        {/* Tier Information */}
        <View style={styles.tierCard}>
          <View style={styles.tierHeader}>
            <Ionicons 
              name={getTierIcon(storeCustomer.loyaltyInfo.currentTier)} 
              size={28} 
              color={getTierColor(storeCustomer.loyaltyInfo.currentTier)} 
            />
            <View style={styles.tierInfo}>
              <Text style={styles.tierLabel}>Hạng thành viên</Text>
              <Text style={[styles.tierName, { color: getTierColor(storeCustomer.loyaltyInfo.currentTier) }]}>
                {storeCustomer.loyaltyInfo.currentTier}
              </Text>
            </View>
          </View>
        </View>

        {/* Spending Information */}
        <View style={styles.detailCard}>
          <Text style={styles.cardTitle}>Thông tin chi tiêu</Text>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Tổng chi tiêu</Text>
            <Text style={styles.detailValue}>{formatCurrency(storeCustomer.spendingInfo.totalSpent)}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Số đơn hàng</Text>
            <Text style={styles.detailValue}>{storeCustomer.spendingInfo.totalOrders}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Giá trị trung bình/đơn</Text>
            <Text style={styles.detailValue}>{formatCurrency(storeCustomer.spendingInfo.averageOrderValue)}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Đơn hàng cuối cùng</Text>
            <Text style={styles.detailValue}>{formatDate(storeCustomer.spendingInfo.lastOrderDate)}</Text>
          </View>
        </View>

        {/* Promotion Information */}
        <View style={styles.detailCard}>
          <Text style={styles.cardTitle}>Thông tin khuyến mãi</Text>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Khuyến mãi đã sử dụng</Text>
            <Text style={styles.detailValue}>{storeCustomer.promotionInfo.totalPromotionsUsed}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Tiền đã tiết kiệm</Text>
            <Text style={[styles.detailValue, styles.discountValue]}>
              {formatCurrency(storeCustomer.promotionInfo.totalDiscountReceived)}
            </Text>
          </View>
        </View>

        {/* Customer Information */}
        <View style={styles.detailCard}>
          <Text style={styles.cardTitle}>Thông tin khách hàng</Text>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Họ và tên</Text>
            <Text style={styles.detailValue}>{storeCustomer.customerInfo.fullName}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Số điện thoại</Text>
            <Text style={styles.detailValue}>{storeCustomer.customerInfo.phone}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Ngày tham gia</Text>
            <Text style={styles.detailValue}>{formatDate(storeCustomer.createdAt)}</Text>
          </View>
        </View>

        {/* Contact Preferences */}
        {/* <View style={styles.detailCard}>
          <Text style={styles.cardTitle}>Tùy chọn liên lạc</Text>
          <View style={styles.preferenceRow}>
            <Ionicons 
              name={storeCustomer.contactPreferences.sms ? "checkmark-circle" : "close-circle"} 
              size={20} 
              color={storeCustomer.contactPreferences.sms ? "#34C759" : "#FF3B30"} 
            />
            <Text style={styles.preferenceLabel}>Nhận thông báo SMS</Text>
          </View>
          <View style={styles.preferenceRow}>
            <Ionicons 
              name={storeCustomer.contactPreferences.email ? "checkmark-circle" : "close-circle"} 
              size={20} 
              color={storeCustomer.contactPreferences.email ? "#34C759" : "#FF3B30"} 
            />
            <Text style={styles.preferenceLabel}>Nhận thông báo Email</Text>
          </View>
          <View style={styles.preferenceRow}>
            <Ionicons 
              name={storeCustomer.contactPreferences.phone ? "checkmark-circle" : "close-circle"} 
              size={20} 
              color={storeCustomer.contactPreferences.phone ? "#34C759" : "#FF3B30"} 
            />
            <Text style={styles.preferenceLabel}>Nhận cuộc gọi</Text>
          </View>
        </View> */}
    </ScrollView>
  );

  // Render Promotions Tab Content
  const renderPromotionsTab = () => (
    <ScrollView 
      style={styles.content} 
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={promotionsLoading}
          onRefresh={fetchPromotions}
          tintColor="#007aff"
          colors={['#007aff']}
        />
      }
    >
      {/* Store Info Card */}
      <View style={styles.storeCard}>
        <View style={styles.storeHeader}>
          <Ionicons name="storefront" size={32} color="#ff6d6d" />
          <View style={styles.storeInfo}>
            <Text style={styles.storeName}>{storeCustomer?.storeId?.storeName}</Text>
          </View>
        </View>
      </View>

      {promotionsLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007aff" />
          <Text style={styles.loadingText}>Đang tải khuyến mãi...</Text>
        </View>
      ) : promotionsError ? (
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={64} color="#ff3b30" />
          <Text style={styles.errorTitle}>Có lỗi xảy ra</Text>
          <Text style={styles.errorMessage}>{promotionsError}</Text>
          <TouchableOpacity onPress={fetchPromotions} style={styles.retryButton}>
            <Text style={styles.retryButtonText}>Thử lại</Text>
          </TouchableOpacity>
        </View>
      ) : promotions.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="gift-outline" size={64} color="#8e8e93" />
          <Text style={styles.emptyTitle}>Chưa có khuyến mãi</Text>
          <Text style={styles.emptyMessage}>Cửa hàng chưa có khuyến mãi nào đang hoạt động</Text>
        </View>
      ) : (
        promotions.map((promotion) => (
          <TouchableOpacity 
            key={promotion._id} 
            style={styles.promotionCard}
            onPress={() => router.push({
              pathname: "/detailpromotion/detailpromotion",
              params: { promotionId: promotion._id },
            })}
            activeOpacity={0.7}
          >
            <View style={styles.promotionHeader}>
              <View style={styles.promotionIconContainer}>
                <Ionicons 
                  name={isPromotionActive(promotion) ? "gift" : "gift-outline"} 
                  size={24} 
                  color={isPromotionActive(promotion) ? "#ff6d6d" : "#8e8e93"} 
                />
              </View>
              <View style={styles.promotionInfo}>
                <Text style={styles.promotionName}>{promotion.name}</Text>
                {promotion.description && (
                  <Text style={styles.promotionDescription}>{promotion.description}</Text>
                )}
              </View>
              {isPromotionActive(promotion) && (
                <View style={styles.activeBadge}>
                  <Text style={styles.activeBadgeText}>Đang áp dụng</Text>
                </View>
              )}
            </View>
            
            <View style={styles.promotionDetails}>
              <View style={styles.promotionDetailRow}>
                <Ionicons name="pricetag-outline" size={16} color="#8e8e93" />
                <Text style={styles.promotionDetailText}>
                  {formatPromotionValue(promotion)}
                </Text>
              </View>
              
              {promotion.code && (
                <View style={styles.promotionDetailRow}>
                  <Ionicons name="code-outline" size={16} color="#8e8e93" />
                  <Text style={styles.promotionCode}>{promotion.code}</Text>
                </View>
              )}
              
              <View style={styles.promotionDetailRow}>
                <Ionicons name="calendar-outline" size={16} color="#8e8e93" />
                <Text style={styles.promotionDetailText}>
                  {formatPromotionDate(promotion.startTime)} - {formatPromotionDate(promotion.endTime)}
                </Text>
              </View>
              
              <View style={styles.promotionDetailRow}>
                <Ionicons name="apps-outline" size={16} color="#8e8e93" />
                <Text style={styles.promotionDetailText}>
                  {formatPromotionType(promotion.config?.type || '')}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        ))
      )}
    </ScrollView>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#1d1d1f" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {activeTab === 'points' ? 'Chi tiết điểm tích lũy' : 'Khuyến mãi'}
        </Text>
        {/* <View style={styles.headerRight} /> */}
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'points' && styles.activeTab]}
          onPress={() => setActiveTab('points')}
        >
          <Ionicons 
            name="star-outline" 
            size={20} 
            color={activeTab === 'points' ? '#ff6d6d' : '#8e8e93'} 
          />
          <Text style={[styles.tabText, activeTab === 'points' && styles.activeTabText]}>
            Điểm tích lũy
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tab, activeTab === 'promotions' && styles.activeTab]}
          onPress={() => setActiveTab('promotions')}
        >
          <Ionicons 
            name="gift-outline" 
            size={20} 
            color={activeTab === 'promotions' ? '#ff6d6d' : '#8e8e93'} 
          />
          <Text style={[styles.tabText, activeTab === 'promotions' && styles.activeTabText]}>
            Khuyến mãi
          </Text>
        </TouchableOpacity>
      </View>

      {/* Tab Content */}
      {activeTab === 'points' ? renderPointsTab() : renderPromotionsTab()}
    </SafeAreaView>
  );
}
