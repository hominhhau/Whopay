import CircleButton from "@/components/buttons/CircleButton";
import PrimaryButton from "@/components/buttons/PrimaryButton";
import CustomInput from "@/components/input/CustomInput";
import { authService } from "@/services/authService";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Alert, SafeAreaView, Text, View } from "react-native";
import { styles } from "./Resetpassword.styles";

export default function ResetpasswordScreen() {
  const router = useRouter();
  const [step, setStep] = useState<"request" | "verify">("request");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRequestOtp = async () => {
    if (!email.trim()) return Alert.alert("Lỗi", "Vui lòng nhập email");
    try {
      setLoading(true);
      const res = await authService.requestForgotPasswordOtpEmail(email.trim());
      setLoading(false);
      if (res?.success !== false) {
        Alert.alert("Đã gửi OTP", "Vui lòng kiểm tra email để lấy mã OTP.");
        setStep("verify");
      } else {
        Alert.alert("Lỗi", res?.message || "Không thể gửi OTP");
      }
    } catch (e: any) {
      setLoading(false);
      Alert.alert("Lỗi", e.message || "Không thể gửi OTP");
    }
  };

  const handleVerifyAndReset = async () => {
    if (!email.trim() || !otp.trim() || !newPassword.trim()) {
      return Alert.alert("Lỗi", "Vui lòng nhập đầy đủ email, OTP và mật khẩu mới");
    }
    if (newPassword !== confirmPassword) {
      return Alert.alert("Lỗi", "Mật khẩu xác nhận không khớp");
    }
    try {
      setLoading(true);
      const res = await authService.verifyEmailOtpAndResetPassword(
        email.trim(),
        otp.trim(),
        newPassword.trim()
      );
      setLoading(false);
      if (res?.success !== false) {
        Alert.alert("Thành công", "Đặt lại mật khẩu thành công", [
          { text: "Đăng nhập", onPress: () => router.replace("/auth/login") },
        ]);
      } else {
        Alert.alert("Lỗi", res?.message || "Xác thực OTP thất bại");
      }
    } catch (e: any) {
      setLoading(false);
      Alert.alert("Lỗi", e.message || "Không thể đặt lại mật khẩu");
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.title}>Quên mật khẩu</Text>
        <Text style={styles.subtitle}>
          {step === "request"
            ? "Nhập email để nhận mã OTP đặt lại mật khẩu."
            : "Nhập mã OTP gửi đến email và mật khẩu mới."}
        </Text>

        {step === "request" ? (
          <View style={styles.input}>
            <CustomInput
              placeholder="Nhập email để nhận mã OTP"
              value={email}
              onChangeText={setEmail}
              icon="mail-outline"
            />
          </View>
        ) : (
          <>
            <View style={styles.input}>
              <CustomInput
                placeholder="Email"
                value={email}
                onChangeText={setEmail}
                icon="mail-outline"
              />
            </View>
            <View style={styles.input}>
              <CustomInput
                placeholder="Mã OTP"
                value={otp}
                onChangeText={setOtp}
                icon="shield-checkmark-outline"
                type="number"
              />
            </View>
            <View style={styles.input}>
              <CustomInput
                placeholder="Mật khẩu mới"
                value={newPassword}
                onChangeText={setNewPassword}
                icon="lock-closed-outline"
                password
              />
            </View>
            <View style={styles.input}>
              <CustomInput
                placeholder="Xác nhận mật khẩu mới"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                icon="lock-closed-outline"
                password
              />
            </View>
          </>
        )}

        <PrimaryButton
          title={loading ? (step === "request" ? "Đang gửi..." : "Đang đặt lại...") : (step === "request" ? "Gửi OTP" : "Đặt lại mật khẩu")}
          style={styles.continueBtn}
          disabled={loading}
          onPress={step === "request" ? handleRequestOtp : handleVerifyAndReset}
        />

        <View style={styles.footer}>
          <CircleButton onPress={() => router.back()} />
        </View>
      </View>
    </SafeAreaView>
  );
}
