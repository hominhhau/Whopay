import CircleButton from "@/components/buttons/CircleButton";
import PrimaryButton from "@/components/buttons/PrimaryButton";
import CustomInput from "@/components/input/CustomInput";
import { authService } from "@/services/authService";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import { Alert, SafeAreaView, Text, View } from "react-native";
import { styles } from "./Changepassword.styles";

export default function ChangepasswordScreen() {
  const router = useRouter();
  const { userId } = useLocalSearchParams();
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleResetPassword = async () => {
    if (!newPassword || !confirmNewPassword) {
      return Alert.alert("Lỗi", "Vui lòng nhập đầy đủ mật khẩu");
    }
    if (newPassword !== confirmNewPassword) {
      return Alert.alert("Lỗi", "Mật khẩu xác nhận không khớp");
    }

    try {
      setLoading(true);
      const res = await authService.resetPassword(
        userId as string,
        newPassword
      );
      console.log("Reset password result:", res);

      if (res?.success) {
        Alert.alert("Thành công", "Mật khẩu đã được đặt lại", [
          { text: "Đăng nhập", onPress: () => router.push("/auth/login") },
        ]);
      } else {
        Alert.alert("Lỗi", res?.message || "Không thể đặt lại mật khẩu");
      }
    } catch (error: any) {
      console.log("Reset password error:", error);
      Alert.alert("Lỗi", "Không thể đặt lại mật khẩu. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Title */}
      <Text style={styles.title}>Đặt lại mật khẩu</Text>
      <Text style={styles.subtitle}>Hãy nhập mật khẩu mới của bạn</Text>

      {/* Password */}
      <View style={styles.input}>
        <CustomInput
          placeholder="Mật khẩu mới"
          value={newPassword}
          onChangeText={setNewPassword}
          password
        />
      </View>
      {/* Password */}
      <View style={styles.input}>
        <CustomInput
          placeholder="Xác nhận mật khẩu mới"
          value={confirmNewPassword}
          onChangeText={setConfirmNewPassword}
          password
        />
      </View>

      {/* Button */}
      <PrimaryButton
        title={loading ? "Đang xử lý..." : "Hoàn thành"}
        style={styles.doneBtn}
        onPress={handleResetPassword}
      />

      {/* Footer Back Button */}
      <View style={styles.footer}>
        <CircleButton onPress={() => router.back()} />
      </View>
    </SafeAreaView>
  );
}
