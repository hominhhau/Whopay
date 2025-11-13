import CustomProductList from "@/components/cardproductlist/CustomProductList";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useLocalSearchParams } from "expo-router";
import React, { useState, useEffect } from "react";
import { SafeAreaView, ScrollView, Text, View, ActivityIndicator, Alert, TouchableOpacity, Linking, Modal, Image } from "react-native";
import { WebView } from 'react-native-webview';
import { styles } from "./detailinvoice.styles";
import orderService, { type Order } from "../../services/orderService";

export default function DetailInvoiceScreen() {
  const router = useRouter();
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  
  // State cho API
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // State cho WebView
  const [showWebView, setShowWebView] = useState(false);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);

  // Load order details khi component mount
  useEffect(() => {
    if (orderId) {
      loadOrderDetails();
    }
  }, [orderId]);

  const loadOrderDetails = async () => {
    if (!orderId) return;

    try {
      setLoading(true);
      setError(null);
      
      const response = await orderService.getOrderById(orderId);

      console.log('response', response);
      console.log('eInvoice data:', response.data?.eInvoice);
      console.log('pdfUrl:', response.data?.eInvoice?.pdfUrl);
      
      if (response.success && response.data) {
        setOrder(response.data);
      } else {
        setError(response.message || "Không thể tải chi tiết hóa đơn");
        Alert.alert("Lỗi", response.message || "Không thể tải chi tiết hóa đơn");
      }
    } catch (err) {
      console.error('Error loading order details:', err);
      setError("Có lỗi xảy ra khi tải dữ liệu");
      Alert.alert("Lỗi", "Có lỗi xảy ra khi tải dữ liệu");
    } finally {
      setLoading(false);
    }
  };

  // Helper functions
  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatCurrency = (amount: number) => {
    return amount.toLocaleString('vi-VN') + ' VND';
  };

  // Hàm lấy URL PDF từ eInvoice (hỗ trợ nhiều nguồn)
  const getPDFUrl = () => {
    if (!order?.eInvoice) return null;
    
    // Ưu tiên: pdfDocument.url > pdfData?.url > pdfUrl > tạo từ IPFS hash
    const pdfUrl = order.eInvoice.pdfDocument?.url 
      || order.eInvoice.pdfData?.url 
      || order.eInvoice.pdfUrl;
    
    if (pdfUrl) return pdfUrl;
    
    // Nếu không có URL, tạo từ IPFS hash
    const ipfsHash = order.eInvoice.blockchainData?.ipfsHash 
      || order.eInvoice.pdfDocument?.ipfsHash;
    
    if (ipfsHash) {
      // Sử dụng IPFS gateway công cộng
      return `https://ipfs.io/ipfs/${ipfsHash}`;
    }
    
    return null;
  };

  // Hàm mở hóa đơn điện tử trong WebView
  const openPDFInvoice = () => {
    const pdfUrl = getPDFUrl();
    
    if (!pdfUrl) {
      Alert.alert("Thông báo", "Hóa đơn điện tử chưa có sẵn");
      return;
    }

    console.log('Opening PDF URL:', pdfUrl);
    setPdfUrl(pdfUrl);
    setShowWebView(true);
  };

  // Hàm đóng WebView
  const closeWebView = () => {
    setShowWebView(false);
    setPdfUrl(null);
  };

  // Hàm mở trang web bằng external browser
  const openPDFInBrowser = () => {
    if (!pdfUrl) return;
    
    Linking.openURL(pdfUrl).catch((err) => {
      console.error('Error opening web page in browser:', err);
      Alert.alert("Lỗi", "Không thể mở trang web trong trình duyệt");
    });
  };

  // Loading state
  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        {/* Background Image */}
        <Image 
          source={require('../../assets/images/background.png')} 
          style={styles.backgroundImage}
          resizeMode="cover"
        />
        
        <View style={styles.headerContainer}>
          <Ionicons name="chevron-back-outline" size={24} color="#1d1d1f" onPress={() => router.back()} />
          <Text style={styles.titleHeader}>Chi tiết hóa đơn</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#ff7875" />
          <Text style={{ marginTop: 10, color: '#1d1d1f', fontSize: 16 }}>Đang tải chi tiết hóa đơn...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Error state
  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        {/* Background Image */}
        <Image 
          source={require('../../assets/images/background.png')} 
          style={styles.backgroundImage}
          resizeMode="cover"
        />
        
        <View style={styles.headerContainer}>
          <Ionicons name="chevron-back-outline" size={24} color="#1d1d1f" onPress={() => router.back()} />
          <Text style={styles.titleHeader}>Chi tiết hóa đơn</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
          <Text style={{ color: '#FF3B30', textAlign: 'center', marginBottom: 10, fontSize: 16 }}>{error}</Text>
          <Text 
            style={{ color: '#ff7875', textDecorationLine: 'underline', fontSize: 16 }}
            onPress={loadOrderDetails}
          >
            Thử lại
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // No data state
  if (!order) {
    return (
      <SafeAreaView style={styles.container}>
        {/* Background Image */}
        <Image 
          source={require('../../assets/images/background.png')} 
          style={styles.backgroundImage}
          resizeMode="cover"
        />
        
        <View style={styles.headerContainer}>
          <Ionicons name="chevron-back-outline" size={24} color="#1d1d1f" onPress={() => router.back()} />
          <Text style={styles.titleHeader}>Chi tiết hóa đơn</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ color: '#1d1d1f', textAlign: 'center', fontSize: 16 }}>Không tìm thấy hóa đơn</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Background Image */}
      <Image 
        source={require('../../assets/images/background.png')} 
        style={styles.backgroundImage}
        resizeMode="cover"
      />
      
      <View style={styles.headerContainer}>
        <Ionicons name="chevron-back-outline" size={24} color="#1d1d1f" onPress={() => router.back()} />
        <Text style={styles.titleHeader}>Chi tiết hóa đơn</Text>
        <View style={{ width: 24 }} />
      </View>
      <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }}>
        <View style={styles.headerDetail}>
          <View style={{flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 0}}>
            <View style={{flexDirection: 'row', alignItems: 'center', flex: 1}}>
              <Ionicons name="storefront-outline" size={20} color="#ff7875" />
              <Text style={{ fontWeight: '600', fontSize: 16, color: '#1d1d1f', marginLeft: 8 }}>Cửa hàng: </Text>
            </View>
            <Text style={{ fontSize: 16, color: '#1d1d1f' }}>{order.storeId?.storeName || 'N/A'}</Text>
          </View>
          <View style={{flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 0}}>
            <View style={{flexDirection: 'row', alignItems: 'center', flex: 1}}>
              <Ionicons name="location-outline" size={20} color="#34C759" />
              <Text style={{ fontWeight: '600', fontSize: 16, color: '#1d1d1f', marginLeft: 8 }}>Chi nhánh:</Text>
            </View>
            <Text style={{ fontSize: 16, color: '#1d1d1f' }}>{order.branchId?.branchName || 'N/A'}</Text>
          </View>
          <View style={{flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 0}}>
            <View style={{flexDirection: 'row', alignItems: 'center', flex: 1}}>
              <Ionicons name="person-outline" size={20} color="#007AFF" />
              <Text style={{ fontWeight: '600', fontSize: 16, color: '#1d1d1f', marginLeft: 8 }}>Nhân viên:</Text>
            </View>
            <Text style={{ fontSize: 16, color: '#1d1d1f' }}>{order.staffId?.fullName || 'N/A'}</Text>
          </View>
          
          <View style={{flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 0}}>
            <View style={{flexDirection: 'row', alignItems: 'center', flex: 1}}>
              <Ionicons name="calendar-outline" size={20} color="#FF9500" />
              <Text style={{ fontWeight: '600', fontSize: 16, color: '#1d1d1f', marginLeft: 8 }}>Ngày tạo:</Text>
            </View>
            <Text style={{ fontSize: 16, color: '#1d1d1f' }}>{formatDateTime(order.orderDate)}</Text>
          </View>
          
          
          {/* Thông tin hóa đơn điện tử */}
          {order.eInvoice && (
            <>
              <View style={{flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 0}}>
                <View style={{flexDirection: 'row', alignItems: 'center', flex: 1}}>
                  <Ionicons name="document-text-outline" size={20} color="#5856D6" />
                  <Text style={{ fontWeight: '600', fontSize: 16, color: '#1d1d1f', marginLeft: 8 }}>Mã hóa đơn{"\n"} điện tử:</Text>
                </View>
                <Text style={{ fontSize: 16, color: '#1d1d1f' }}>{order.eInvoice.invoiceId}</Text>
              </View>
              <View style={{flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 0}}>
                <View style={{flexDirection: 'row', alignItems: 'center', flex: 1}}>
                  <Ionicons name="time-outline" size={20} color="#AF52DE" />
                  <Text style={{ fontWeight: '600', fontSize: 16, color: '#1d1d1f', marginLeft: 8 }}>Ngày hóa đơn:</Text>
                </View>
                <Text style={{ fontSize: 16, color: '#1d1d1f' }}>{formatDateTime(order.eInvoice.invoiceDate)}</Text>
              </View>
              {order.eInvoice.pdfUrl && (
                <View style={{flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 0}}>
                  <View style={{flexDirection: 'row', alignItems: 'center', flex: 1}}>
                    <Ionicons name="link-outline" size={20} color="#34C759" />
                    <Text style={{ fontWeight: '600', fontSize: 16, color: '#1d1d1f', marginLeft: 8 }}>PDF URL:</Text>
                  </View>
                  <Text style={{ fontSize: 12, color: '#8e8e93', flex: 1, textAlign: 'right' }} numberOfLines={1} ellipsizeMode="middle">
                    {order.eInvoice.pdfUrl}
                  </Text>
                </View>
              )}
            </>
          )}
        </View>
        <View style={styles.listContainer}>
          <View style={{flexDirection: 'row', alignItems: 'center', marginBottom: 16}}>
            <Ionicons name="list-outline" size={24} color="#ff7875" />
            <Text style={{ fontWeight: '700', fontSize: 18, color: '#1d1d1f', marginLeft: 8 }}>Danh sách sản phẩm</Text>
          </View>
          <View style={{ marginTop: 10 }}>
            {order.items.map((item, index) => (
            <CustomProductList
                key={index}
                image={item.productImages && item.productImages.length > 0 
                  ? item.productImages[0] 
                  : 'https://via.placeholder.com/200x200?text=No+Image'}
                title={item.productName}
              quantity={item.quantity}
                price={formatCurrency(item.totalAmount)}
            />
          ))}
          </View>
        </View>

        {/* Khuyến mãi - Mục riêng biệt */}
        {order.promotionsApplied && order.promotionsApplied.length > 0 && (
          <View style={styles.promotionContainer}>
            <View style={styles.promotionHeader}>
              <Ionicons name="gift-outline" size={20} color="#1d1d1f" />
              <Text style={styles.promotionTitle}>Khuyến mãi đã áp dụng</Text>
            </View>
            {order.promotionsApplied.map((promo, index) => (
              <View key={index} style={styles.promotionItem}>
                <View style={styles.promotionItemHeader}>
                  <Text style={styles.promotionName}>
                    {promo.promotionName || 'Khuyến mãi'}
                  </Text>
                  <Text style={styles.promotionDiscount}>
                    -{formatCurrency(promo.discountAmount)}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}
        <View style={styles.paymentContainer}>
          <View style={{flexDirection: 'row', alignItems: 'center', marginBottom: 16}}>
            <Ionicons name="card-outline" size={24} color="#34C759" />
            <Text style={{ fontWeight: '700', fontSize: 18, color: '#1d1d1f', marginLeft: 8 }}>Thanh toán</Text>
          </View>
          <View style={{flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12}}>
            <Text style={styles.titlePayment}>Tổng tiền hàng:</Text>
            <Text style={styles.titlePayment}>{formatCurrency(order.subtotal)}</Text>
          </View>
          {order.discountAmount > 0 && (
          <View style={{flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12}}>
            <Text style={styles.titlePayment}>Giảm giá:</Text>
              <Text style={{ color: "#FF3B30", fontWeight: '600', fontSize: 16}}> - {formatCurrency(order.discountAmount)}</Text>
            </View>
          )}
          {order.taxAmount > 0 && (
            <View style={{flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12}}>
              <Text style={styles.titlePayment}>Thuế:</Text>
              <Text style={{ color: "#FF9500", fontWeight: '600', fontSize: 16}}> + {formatCurrency(order.taxAmount)}</Text>
            </View>
          )}
          <View style={{ borderTopWidth: 1, borderColor: '#e5e5e7', marginVertical: 16 }}></View>
          <View style={{flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12}}>
            <Text style={{ fontWeight: '700', fontSize: 18, color: '#1d1d1f' }}>Tổng cộng:</Text>
            <Text style={{ fontWeight: '700', fontSize: 18, color: '#1d1d1f' }}>{formatCurrency(order.totalAmount)}</Text>
          </View>
          <View style={{flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12}}>
            <Text style={styles.titlePayment}>Phương thức thanh toán:</Text>
            <Text style={styles.titlePayment}>
              {order.paymentMethod === 'cash' ? 'Tiền mặt' :
               order.paymentMethod === 'bank_transfer' ? 'Chuyển khoản' : 'QR Code'}
            </Text>
          </View>
        </View>

        {/* Nút xem hóa đơn điện tử - Cuối trang */}
        {order.eInvoice && getPDFUrl() && (
          <View style={styles.eInvoiceContainer}>
            <TouchableOpacity 
              style={styles.viewInvoiceButton}
              onPress={openPDFInvoice}
            >
              <Ionicons name="document-text-outline" size={20} color="#007AFF" />
              <Text style={styles.viewInvoiceText}>Xem hóa đơn điện tử</Text>
              <Ionicons name="chevron-forward-outline" size={16} color="#007AFF" />
            </TouchableOpacity>
            <Text style={styles.eInvoiceNote}>
              Mã hóa đơn: {order.eInvoice.invoiceId}
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Modal WebView để hiển thị trang web */}
      <Modal
        visible={showWebView}
        animationType="slide"
        presentationStyle="fullScreen"
      >
        <SafeAreaView style={styles.webViewContainer}>
          <View style={styles.webViewHeader}>
            <TouchableOpacity onPress={closeWebView} style={styles.closeButton}>
              <Ionicons name="close-outline" size={24} color="#007AFF" />
            </TouchableOpacity>
            <Text style={styles.webViewTitle}>Hóa đơn điện tử</Text>
            <TouchableOpacity onPress={openPDFInBrowser} style={styles.openInBrowserButton}>
              <Ionicons name="open-outline" size={20} color="#007AFF" />
            </TouchableOpacity>
          </View>
          
          {pdfUrl && (
            <WebView
              source={{ uri: pdfUrl }}
              style={styles.webView}
              javaScriptEnabled={true}
              domStorageEnabled={true}
              startInLoadingState={true}
              scalesPageToFit={true}
            />
          )}
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}
