import CircleButton from "@/components/buttons/CircleButton";
import PrimaryButton from "@/components/buttons/PrimaryButton";
import CustomInput from "@/components/input/CustomInput";
import { authService } from "@/services/authService";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, SafeAreaView, Text, TouchableOpacity, View } from "react-native";
import { styles } from "./RegisterScreen.styles";

export default function RegisterScreen() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  // const [birthDay, setBirthDay] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleRegister = async () => {
    // Validate inputs
    if (!name.trim()) {
      Alert.alert("Lỗi", "Vui lòng nhập họ và tên");
      return;
    }
    
    if (!phone.trim()) {
      Alert.alert("Lỗi", "Vui lòng nhập số điện thoại");
      return;
    }
    
    if (!email.trim()) {
      Alert.alert("Lỗi", "Vui lòng nhập email");
      return;
    }
    
    if (!password.trim()) {
      Alert.alert("Lỗi", "Vui lòng nhập mật khẩu");
      return;
    }

    if (password.length < 8) {
      Alert.alert("Lỗi", "Mật khẩu phải có ít nhất 8 ký tự");
      return;
    }
    
    // if (!birthDay.trim()) {
    //   Alert.alert("Lỗi", "Vui lòng nhập ngày sinh");
    //   return;
    // }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert("Lỗi", "Email không hợp lệ");
      return;
    }

    // Validate phone format (Vietnamese phone number)
    const phoneRegex = /^(0[3|5|7|8|9])+([0-9]{8})$/;
    if (!phoneRegex.test(phone)) {
      Alert.alert("Lỗi", "Số điện thoại không hợp lệ");
      return;
    }

    setIsLoading(true);
    
    try {
      const userData = {
        phone: phone.trim(),
        password: password.trim(),
        email: email.trim(),
        fullName: name.trim(),
        // birthDate: birthDay.trim(),
      };

      console.log('Register data:', userData);

      const response = await authService.register(userData);
      
      if (!response.success) {
        throw new Error(response.message || "Đăng ký thất bại");
      }
      
      Alert.alert("Thành công", response.message || "Đăng ký thành công!", [
        {
          text: "OK",
          onPress: () => router.push("/auth/login")
        }
      ]);
      
    } catch (error: any) {
      Alert.alert("Lỗi đăng ký", error.message || "Có lỗi xảy ra, vui lòng thử lại");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerText}>Bắt đầu</Text>
        <Text style={[styles.headerText, styles.brand]}>
          bằng cách tạo 1 tài khoản miễn phí
        </Text>
      </View>

      {/* Form */}
      <View style={styles.formWrapper}>
        <Text style={styles.title}>Đăng ký</Text>

        {/* Họ và tên */}
        <View style={styles.input}>
          <CustomInput
            placeholder="Họ và tên"
            value={name}
            onChangeText={setName}
            icon="person-outline"
          />
        </View>
        {/* Số điện thoại */}
        <View style={styles.input}>
          <CustomInput
            placeholder="Số điện thoại"
            value={phone}
            onChangeText={setPhone}
            icon="call-outline"
            type="number"
          />
        </View>
        {/* Email */}
        <View style={styles.input}>
          <CustomInput
            placeholder="Nhập email"
            value={email}
            onChangeText={setEmail}
            icon="mail-outline"
          />
        </View>
        {/* Birthday */}
        {/* <View style={styles.input}>
          <CustomInput
            placeholder="Ngày sinh"
            value={birthDay}
            onChangeText={setBirthDay}
            icon="calendar-clear-outline"
          />
        </View> */}
        {/* Password */}
        <View style={styles.input}>
          <CustomInput
            placeholder="Mật khẩu"
            value={password}
            onChangeText={setPassword}
            password
          />
        </View>

        {/* Button */}
        <PrimaryButton 
          title={isLoading ? "Đang đăng ký..." : "Đăng ký"} 
          style={styles.registerBtn}
          onPress={handleRegister}
          disabled={isLoading}
        />

        {/* Login */}
        <View style={styles.loginRow}>
          <Text style={styles.loginText}>Thành viên mới?</Text>
          <TouchableOpacity onPress={() => router.push("/auth/login")}>
            <Text style={styles.loginLink}> Đăng nhập</Text>
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <CircleButton onPress={() => router.back()} />
        </View>
      </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
