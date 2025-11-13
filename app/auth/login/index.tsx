import CircleButton from "@/components/buttons/CircleButton";
import PrimaryButton from "@/components/buttons/PrimaryButton";
import CustomInput from "@/components/input/CustomInput";
import { type FieldErrors } from "@/lib/validation/auth";
import { authService } from "@/services/authService";
import { useAuthStore } from "@/stores/authStore";
import { Checkbox } from "expo-checkbox";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { Alert, SafeAreaView, Text, TouchableOpacity, View } from "react-native";
import { validateLogin } from "../../../lib/validation/auth";
import { styles } from "./LoginScreen.styles";
import pushNotificationService from "@/services/pushNotificationService";
import { appUserService } from "@/services/appUser";

export default function LoginScreen() {
  const router = useRouter();
  const { setAuth, setRememberLogin, savedPhone, savedPassword, rememberLogin } = useAuthStore();
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  // Load saved data khi component mount
  useEffect(() => {
    // Load saved data
    if (savedPhone) {
      setPhone(savedPhone);
    }
    if (savedPassword) {
      setPassword(savedPassword);
    }
    setRemember(rememberLogin);
  }, [savedPhone, savedPassword, rememberLogin]);

  const handlePhoneChange = (value: string) => {
    setPhone(value);
    // Clear error khi user nhập lại
    if (errors.emailOrPhone) {
      setErrors(prev => ({ ...prev, emailOrPhone: null }));
    }
  };

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    // Clear error khi user nhập lại
    if (errors.password) {
      setErrors(prev => ({ ...prev, password: null }));
    }
  };

  const handleLogin = async () => {

    // Sử dụng validation từ lib
    const validation = validateLogin(phone, password);
    
    if (!validation.isValid) {
      setErrors(validation.errors);
      
      // Hiển thị lỗi đầu tiên
      const firstError = validation.errors.emailOrPhone || validation.errors.password;
      if (firstError) {
        Alert.alert("Lỗi", firstError);
      }
      return;
    }

    // Clear errors nếu validation thành công
    setErrors({});
    setIsLoading(true);
    
    try {
      // Lấy push token trước khi đăng nhập
      const pushToken = await pushNotificationService.getStoredToken();
      
      // Đăng nhập với pushToken (nếu có)
      const response = await authService.login(phone, password, pushToken || undefined);
      
      // Kiểm tra response có hợp lệ không
      if (!response.success || !response.token || !response.user) {
        throw new Error(response.message || "Đăng nhập thất bại");
      }
      
      // Lưu auth vào Zustand store (đã tự động lưu vào AsyncStorage nhờ persist)
      setAuth(response.token, response.user);
      
      // Lưu thông tin remember login
      if (remember) {
        setRememberLogin(true, phone, password);
      } else {
        setRememberLogin(false);
      }
      
      console.log('Đăng nhập thành công, lưu data vào AsyncStorage');
      
      // Nếu chưa có pushToken, thử lấy và gửi lên backend
      if (!pushToken) {
        pushNotificationService.getStoredToken().then(async (token) => {
          if (token && response.user?._id) {
            try {
              console.log('📤 Đang gửi push token lên backend sau khi đăng nhập...');
              await appUserService.updatePushToken(token);
              console.log('✅ Đã lưu push token lên backend');
            } catch (error: any) {
              console.error('❌ Lỗi khi lưu push token:', error.message);
            }
          }
        });
      } else {
        console.log('✅ Push token đã được gửi khi đăng nhập');
      }
      
      // Navigate directly to tabs after successful login
      router.push("/(tabs)");
      
    } catch (error: any) {
      Alert.alert("Lỗi đăng nhập", error.message || "Có lỗi xảy ra, vui lòng thử lại");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerText}>Chào mừng bạn đến với</Text>
        <Text style={[styles.headerText, styles.brand]}>WhoPay !</Text>
      </View>

      {/* Form */}
      <View style={styles.formWrapper}>
        <Text style={styles.title}>Đăng nhập</Text>
        {/* Phone */}
        <View style={styles.input}>
          <CustomInput
            placeholder="Nhập email hoặc số điện thoại"
            value={phone}
            onChangeText={handlePhoneChange}
            icon="call-outline"
            
          />
          {errors.emailOrPhone && (
            <Text style={styles.errorText}>{errors.emailOrPhone}</Text>
          )}
        </View>
        {/* Password */}
        <View style={styles.input}>
          <CustomInput
            placeholder="Nhập mật khẩu"
            value={password}
            onChangeText={handlePasswordChange}
            password
          />
          {errors.password && (
            <Text style={styles.errorText}>{errors.password}</Text>
          )}
        </View>
        {/* Options */}
        <View style={styles.row}>
          <View style={styles.rememberWrap}>
            <Checkbox value={remember} onValueChange={setRemember} />
            <Text style={styles.rememberText}>Ghi nhớ đăng nhập</Text>
          </View>
          <TouchableOpacity onPress={() => router.push("/auth/resetpassword")}>
            <Text style={styles.forgot}>Quên mật khẩu?</Text>
          </TouchableOpacity>
        </View>
        {/* Button */}
        <PrimaryButton
          title={isLoading ? "Đang đăng nhập..." : "Đăng nhập"}
          style={styles.loginBtn}
          onPress={handleLogin}
          disabled={isLoading}
        />
        {/* Register */}
        <View style={styles.registerRow}>
          <Text style={styles.registerText}>Thành viên mới?</Text>
          <TouchableOpacity onPress={() => router.push("/auth/register")}>
            <Text style={styles.registerLink}> Đăng ký ngay</Text>
          </TouchableOpacity>
        </View>
        {/* Footer */}
        <View style={styles.footer}>
          <CircleButton onPress={() => router.back()} />
        </View>
      </View>
    </SafeAreaView>
  );
}
