import CircleButton from "@/components/buttons/CircleButton";
import PrimaryButton from "@/components/buttons/PrimaryButton";
import { authService } from "@/services/authService";
import { firebaseAuth as auth } from "@/services/firebaseMock";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  SafeAreaView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { styles } from "./VerifyOTP.styles";

export default function VerifyOTPScreen() {
  const router = useRouter();
  const { phone, verificationId } = useLocalSearchParams();
  const [otp, setOtp] = useState(Array(6).fill(""));
  const inputs = useRef<(TextInput | null)[]>([]);
  const [timer, setTimer] = useState(30);
  const [loading, setLoading] = useState(false);

  //Đếm ngược
  useEffect(() => {
    if (timer > 0) {
      const countdown = setTimeout(() => setTimer(timer - 1), 1000);
      return () => clearTimeout(countdown);
    }
  }, [timer]);

  // Xử lý thay đổi OTP, tự động chuyển focus
  const handleChange = (text: string, index: number) => {
    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);

    if (text && index < 5) {
      inputs.current[index + 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const code = otp.join("");
    if (code.length !== 6)
      return Alert.alert("Lỗi", "Vui lòng nhập đủ 6 số OTP");

    try {
      setLoading(true);
      //Tạo credential từ verificationId + code
      const credential = auth.PhoneAuthProvider.credential(
        verificationId as string,
        code
      );
      //Xác thực OTP với Mock Firebase
      const userCredential = await auth.signInWithCredential(credential);
      console.log("UserCredential:", userCredential.user.toJSON());
      //Lấy ID Token từ Firebase
      const idToken = await userCredential.user.getIdToken();
      console.log("Firebase ID Token:", idToken);
      //Gọi API verify-otp-success với idToken
      const res = await authService.verifyOTPSuccess(idToken);

      if (!res || !res.userId) {
        throw new Error("Không nhận được userId từ BE");
      }
      Alert.alert("Thành công", "Xác minh OTP thành công!");
      router.push({
        pathname: "/auth/changepassword",
        params: { userId: res.userId },
      });
    } catch (error: any) {
      console.log("Verify Error:", error);
      setLoading(false);
      Alert.alert("Sai mã OTP", "Vui lòng thử lại");
    }
  };

  const handleResend = async () => {
    if (timer > 0) return;
    try {
      const confirmation = await auth.signInWithPhoneNumber(phone as string);
      Alert.alert("Đã gửi lại OTP mới!");
      setTimer(30);
    } catch (error) {
      Alert.alert("Lỗi", "Không thể gửi lại mã OTP!");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Title */}
      <Text style={styles.title}>Sắp hoàn tất !</Text>
      <Text style={styles.subtitle}>
        Nhập 6 mã số đã được gửi đến số điện thoại{" "}
        <Text style={styles.phone}>{phone}</Text> để xác thực.
      </Text>

      {/* OTP Inputs */}
      <View style={styles.otpRow}>
        {otp.map((digit, index) => (
          <TextInput
            key={index}
            ref={(ref) => {
              inputs.current[index] = ref;
            }}
            style={styles.otpInput}
            keyboardType="numeric"
            maxLength={1}
            value={digit}
            onChangeText={(text) => handleChange(text, index)}
          />
        ))}
      </View>

      {/* Button */}
      <PrimaryButton
        title={loading ? "Đang xác minh..." : "Xác minh"}
        style={styles.verifyBtn}
        onPress={handleVerify}
      />

      {/* Resend */}
      <View style={styles.resendWrap}>
        <Text style={styles.resendText}>Chưa nhận được mã? </Text>
        <TouchableOpacity disabled={timer > 0} onPress={handleResend}>
          <Text style={[styles.resendLink, timer > 0 && { opacity: 0.5 }]}>
            Gửi lại
          </Text>
        </TouchableOpacity>
      </View>
      {timer > 0 && (
        <Text style={styles.timer}>
          Thử lại sau 00:{timer.toString().padStart(2, "0")}
        </Text>
      )}

      {/* Footer Back Button */}
      <View style={styles.footer}>
        <CircleButton onPress={() => router.back()} />
      </View>
    </SafeAreaView>
  );
}
