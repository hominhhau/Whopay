import CustomInput from "@/components/input/CustomInput";
import { Ionicons } from "@expo/vector-icons";
import { authService } from "@/services/authService";
import { Alert } from "react-native";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
    Modal,
    SafeAreaView,
    Text,
    TouchableOpacity,
    View
} from "react-native";
import { styles } from "./changepassword.styles";

export default function ChangePasswordScreen() {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setNewConfirmPassword] = useState("");
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const handleChangePassword = async () => {
    // Validate inputs
    if (!currentPassword || !newPassword || !confirmNewPassword) {
      return Alert.alert("Lỗi", "Vui lòng nhập đầy đủ thông tin");
    }
    if (newPassword.length < 6) {
      return Alert.alert("Lỗi", "Mật khẩu mới phải có ít nhất 6 ký tự");
    }
    if (currentPassword === newPassword) {
      return Alert.alert("Lỗi", "Mật khẩu mới không được trùng mật khẩu hiện tại");
    }
    if (newPassword !== confirmNewPassword) {
      return Alert.alert("Lỗi", "Xác nhận mật khẩu chưa khớp");
    }
    try {
      const res = await authService.changeAppUserPassword(currentPassword, newPassword);
      if (res?.success !== false) {
        setShowSuccessModal(true);
      } else {
        Alert.alert("Lỗi", res?.message || "Đổi mật khẩu thất bại");
      }
    } catch (e: any) {
      Alert.alert("Lỗi", e.message || "Đổi mật khẩu thất bại");
    }
  }
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerContainer}>
        <Ionicons
          name="chevron-back-outline"
          size={24}
          color="#fff"
          onPress={() => router.back()}
        />
        <Text style={styles.titleHeader}>Đổi mật khẩu</Text>
      </View>
      <View style={styles.contentContainer}>
        <View style={styles.fieldContainer}>
          <CustomInput
            placeholder="Mật khẩu hiện tại"
            value={currentPassword}
            onChangeText={setCurrentPassword}
            icon="lock-closed-outline"
            password
          />
          <CustomInput
            placeholder="Mật khẩu mới"
            value={newPassword}
            onChangeText={setNewPassword}
            icon="lock-closed-outline"
            password
          />
          <CustomInput
            placeholder="Xác nhận mật khẩu mới "
            value={confirmNewPassword}
            onChangeText={setNewConfirmPassword}
            icon="lock-closed-outline"
            password
          />
        </View>
        <View style={styles.warningContainer}>
            <Ionicons name="warning-outline" size={24} color="orange" />
            <Text>Lưu ý: Không đặt mật khẩu mới trùng với mật khẩu cũ</Text>
        </View>
        <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.button} onPress={handleChangePassword}>
                <Text style={styles.buttonText}>OK</Text>
            </TouchableOpacity>
        </View>
      </View>

      {/* Modal */}
       <Modal
        visible={showSuccessModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowSuccessModal(false)}
      >
        <View
          style={{
            flex: 1,
            justifyContent: "flex-end",
            alignItems: "center",
            backgroundColor: "rgba(0,0,0,0.5)",
          }}
        >
          <View
            style={{
              width: "100%",
              height: 350,
              backgroundColor: "#fff",
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              alignItems: "center",
              paddingVertical: 30,
              paddingHorizontal: 20,
            }}
          >
            <View
              style={{
                backgroundColor: "#ff7b7b",
                borderRadius: 50,
                padding: 15,
                marginBottom: 30,
              }}
            >
              <Ionicons name="checkmark" size={40} color="#fff" />
            </View>

            <Text style={{ fontSize: 20, fontWeight: "700", color: "#333" }}>
              Mật khẩu đã thay đổi
            </Text>
            <Text
              style={{
                fontSize: 14,
                color: "#888",
                textAlign: "center",
                marginVertical: 10,
              }}
            >
              Mật khẩu của bạn đã thay đổi thành công
            </Text>

            <TouchableOpacity
              onPress={() => {
                setShowSuccessModal(false);
                router.push("/auth/login");
              }}
              style={{
                backgroundColor: "#ff7b7b",
                paddingVertical: 12,
                paddingHorizontal: 30,
                borderRadius: 10,
                marginTop: 40,
              }}
            >
              <Text style={{ color: "#fff", fontWeight: "600" }}>
                Trở về Đăng nhập
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
