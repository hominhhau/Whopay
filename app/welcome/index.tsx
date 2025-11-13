import PrimaryButton from "@/components/buttons/PrimaryButton";
import SecondaryButton from "@/components/buttons/SecondaryButton";
import BrandLogo from "@/components/logo/BrandLogo";
import { Stack, useRouter } from "expo-router";
import React from "react";
import { SafeAreaView, StatusBar, Text, View } from "react-native";
import { styles } from "./WelcomeScreen.styles";

export default function WelcomeScreen() {
  const router = useRouter();
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.content}>
        {/* Logo */}
        <View style={styles.logoWrap}>
          <BrandLogo style={styles.logo} />
        </View>
      </View>

      <View style={styles.slogan}>
        {/* Tagline */}
        <View style={styles.taglineWrap}>
          <Text style={styles.display}>
            Quản lý hóa đơn <Text style={styles.highlight}>thông minh</Text>,
          </Text>
          <Text style={styles.display}>
            tích điểm <Text style={styles.highlight}>dễ dàng</Text>.
          </Text>
          <Text style={styles.subtext}>
            Theo dõi chi tiêu, nhận ưu đãi và quản lý mọi thứ trong một nơi.
          </Text>
        </View>

        {/* Buttons */}
        <View style={styles.buttons}>
          <PrimaryButton
            title="Đăng nhập"
            style={styles.primaryBtn}
            onPress={() => router.push("/auth/login")}
          />
          <SecondaryButton
            title="Đăng ký"
            style={styles.secondaryBtn}
            onPress={() => router.push("/auth/register")}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}
