import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Linking, SafeAreaView, ScrollView, Text, TouchableOpacity, View, Alert } from "react-native";
import { styles } from "./supportandcontact.styles";

export default function SupportAndContactScreen() {
  const router = useRouter();

  const contactInfo = {
    email: "whokiot_support@gmail.com",
    phone: "0585576500",
    website: "https://whokiot.io.vn",
  };

  const handleCall = () => {
    Linking.openURL(`tel:${contactInfo.phone}`).catch(() => {
      Alert.alert("Lỗi", "Không thể mở ứng dụng gọi điện");
    });
  };

  const handleEmail = () => {
    Linking.openURL(`mailto:${contactInfo.email}?subject=Hỗ trợ WhoPay`).catch(() => {
      Alert.alert("Lỗi", "Không thể mở ứng dụng email");
    });
  };

  const handleWebsite = () => {
    Linking.openURL(contactInfo.website).catch(() => {
      Alert.alert("Lỗi", "Không thể mở trình duyệt");
    });
  };

  const faqItems = [
    {
      question: "Làm thế nào để quét mã QR hóa đơn?",
      answer: "Mở ứng dụng, chọn tab Quét, sau đó hướng camera vào mã QR trên hóa đơn để quét và xem thông tin.",
    },
    {
      question: "Làm sao để tích điểm?",
      answer: "Điểm sẽ tự động được tích lũy khi bạn thanh toán hóa đơn tại các cửa hàng liên kết với WhoPay.",
    },
    {
      question: "Làm thế nào để đổi mật khẩu?",
      answer: "Vào phần Tài khoản > Đổi mật khẩu, nhập mật khẩu cũ và mật khẩu mới để thay đổi.",
    },
    {
      question: "Tôi quên mật khẩu thì làm sao?",
      answer: "Tại màn hình đăng nhập, nhấn vào 'Quên mật khẩu?' để được hướng dẫn khôi phục mật khẩu qua email hoặc số điện thoại.",
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerContainer}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="chevron-back-outline" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.titleHeader}>Hỗ trợ và liên hệ</Text>
      </View>
      
      <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollView}>
        {/* Thông tin liên hệ */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Thông tin liên hệ</Text>
          <View style={styles.contactCard}>
            <View style={[styles.contactItem, styles.contactItemWithBorder]}>
              <Ionicons name="mail-outline" size={24} color="#ff7875" />
              <View style={styles.contactInfo}>
                <Text style={styles.contactLabel}>Email</Text>
                <Text style={styles.contactValue}>{contactInfo.email}</Text>
              </View>
            </View>
            
            <View style={[styles.contactItem, styles.contactItemWithBorder]}>
              <Ionicons name="call-outline" size={24} color="#ff7875" />
              <View style={styles.contactInfo}>
                <Text style={styles.contactLabel}>Điện thoại</Text>
                <Text style={styles.contactValue}>{contactInfo.phone}</Text>
              </View>
            </View>

            <View style={styles.contactItem}>
              <Ionicons name="globe-outline" size={24} color="#ff7875" />
              <View style={styles.contactInfo}>
                <Text style={styles.contactLabel}>Website</Text>
                <Text style={styles.contactValue}>{contactInfo.website}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Nút hành động */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Liên hệ với chúng tôi</Text>
          <TouchableOpacity style={styles.actionButton} onPress={handleCall}>
            <Ionicons name="call" size={20} color="#fff" />
            <Text style={styles.actionButtonText}>Gọi điện thoại</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.actionButton, styles.emailButton]} onPress={handleEmail}>
            <Ionicons name="mail" size={20} color="#fff" />
            <Text style={styles.actionButtonText}>Gửi email</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.actionButton, styles.websiteButton]} onPress={handleWebsite}>
            <Ionicons name="globe" size={20} color="#fff" />
            <Text style={styles.actionButtonText}>Truy cập website</Text>
          </TouchableOpacity>
        </View>

        {/* Câu hỏi thường gặp */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Câu hỏi thường gặp</Text>
          {faqItems.map((item, index) => (
            <View key={index} style={styles.faqItem}>
              <View style={styles.faqQuestion}>
                <Ionicons name="help-circle" size={20} color="#ff7875" />
                <Text style={styles.faqQuestionText}>{item.question}</Text>
              </View>
              <Text style={styles.faqAnswer}>{item.answer}</Text>
            </View>
          ))}
        </View>

        {/* Thông tin bổ sung */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Chúng tôi luôn sẵn sàng hỗ trợ bạn 24/7. Nếu bạn có bất kỳ câu hỏi nào, vui lòng liên hệ với chúng tôi.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
