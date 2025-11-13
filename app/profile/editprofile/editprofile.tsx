import CustomInput from "@/components/input/CustomInput";
import CustomDatePicker from "@/components/datepicker/CustomDatePicker";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { Alert, Image, Modal, SafeAreaView, Text, TouchableOpacity, View } from "react-native";
import DropDownPicker from "react-native-dropdown-picker";
import * as ImagePicker from "expo-image-picker";
import { useAuthStore } from "@/stores/authStore";
import { appUserService } from "@/services/appUser";
import { styles } from "./editprofile.styles";

export default function EditProfileScreen() {
  const router = useRouter();
  const { user, setAuth, token } = useAuthStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
    // --- Ngày sinh ---
  const [birthDay, setBirthDay] = useState<Date>(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
   // --- Giới tính ---
  const [openGender, setOpenGender] = useState(false);
  const [gender, setGender] = useState<string | null>(null);
  const [genderItems, setGenderItems] = useState([
    { label: "Nam", value: "male" },
    { label: "Nữ", value: "female" },
  ]);

  // Avatar
  const [avatar, setAvatar] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<{ uri: string; type?: string; name?: string } | null>(null);
  const [originalAvatar, setOriginalAvatar] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);

  // Load user data khi vào trang
  useEffect(() => {
    if (user) {
      setName(user.fullName || "");
      setEmail(user.email || "");
      setAddress(user.address || "");
      if (user.birthDate) {
        setBirthDay(new Date(user.birthDate));
      }
      if (user.gender) {
        setGender(user.gender);
      }
      // Load avatar từ S3 URL hoặc default
      const userAvatar = user.avatar || null;
      setAvatar(userAvatar);
      setOriginalAvatar(userAvatar);
    }
  }, [user]);

  // Hiển thị modal khi bấm avatar
  const handleAvatarPress = () => {
    if (avatar) {
      setShowAvatarModal(true);
    } else {
      pickImage();
    }
  };

  // Chọn ảnh từ điện thoại
  const pickImage = async () => {
    try {
      // Yêu cầu quyền truy cập thư viện ảnh
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Quyền truy cập',
          'Vui lòng cấp quyền truy cập thư viện ảnh để tiếp tục.'
        );
        return;
      }

      // Chọn ảnh
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const selectedImage = result.assets[0];
        setAvatar(selectedImage.uri);
        // Lưu thông tin file để upload
        setAvatarFile({
          uri: selectedImage.uri,
          type: selectedImage.mimeType || 'image/jpeg',
          name: selectedImage.fileName || 'avatar.jpg',
        });
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Lỗi', 'Không thể chọn ảnh. Vui lòng thử lại.');
    } finally {
      setShowAvatarModal(false);
    }
  };

  // Xem ảnh lớn
  const viewImage = () => {
    setShowAvatarModal(false);
    setShowImageModal(true);
  };

  // Cập nhật profile (có thể upload ảnh)
  const handleUpdateProfile = async () => {
    if (!name.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập họ và tên.');
      return;
    }

    try {
      setIsLoading(true);

      // Tạo payload
      const payload = {
        fullName: name,
        email: email || undefined,
        address: address || undefined,
        gender: gender || undefined,
        birthDate: birthDay ? birthDay.toISOString().split('T')[0] : undefined,
      };

      // Kiểm tra xem có ảnh mới được chọn không (nếu có avatarFile nghĩa là đã chọn ảnh mới)
      const hasNewAvatar = !!avatarFile;
      
    
      
      // Gọi API với hoặc không có file
      const result = hasNewAvatar && avatarFile
        ? await appUserService.updateProfile(payload, avatarFile)
        : await appUserService.updateProfile(payload);
      
      if (result.success) {
        // Cập nhật user trong store
        if (token && user) {
          const updatedUser = { ...user, ...result.data };
          setAuth(token, updatedUser);
        }
        
        // Reset avatar file sau khi upload thành công
        if (hasNewAvatar && result.data?.avatar) {
          setAvatarFile(null);
          // Cập nhật avatar và originalAvatar bằng URL mới từ server
          setAvatar(result.data.avatar);
          setOriginalAvatar(result.data.avatar);
        }
        
        Alert.alert('Thành công', 'Cập nhật thông tin thành công!');
        router.back();
      } else {
        Alert.alert('Lỗi', result.message || 'Có lỗi xảy ra. Vui lòng thử lại.');
      }
    } catch (error: any) {
      console.error('Update profile error:', error);
      console.error('Error details:', {
        message: error.message,
        code: error.code,
        response: error.response?.data,
        status: error.response?.status,
      });
      Alert.alert('Lỗi', error.message || 'Có lỗi xảy ra. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Image 
        source={require('../../../assets/images/background.png')} 
        style={styles.backgroundImage}
        resizeMode="cover"
      />
      <View style={styles.headerContainer}>
        <Ionicons
          name="chevron-back-outline"
          size={28}
          color="#1d1d1f"
          onPress={() => router.back()}
        />
        <Text style={styles.titleHeader}>Chỉnh sửa thông tin</Text>
      </View>
      <View style={styles.contentContainer}>
        {/* Avatar */}
        <View style={styles.avatarContainer}>
          <TouchableOpacity onPress={handleAvatarPress} activeOpacity={0.7}>
            <Image
              source={
                avatar 
                  ? { uri: avatar } 
                  : require("../../../assets/images/avatar_default.jpg")
              }
              style={styles.avatar}
            />
          </TouchableOpacity>
        </View>
        {/* Form */}
        <View style={styles.formContainer}>
          <CustomInput
            placeholder="Họ và tên"
            value={name}
            onChangeText={setName}
            icon="person-outline"
          />
          <CustomInput
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            icon="mail-outline"
          />
          <CustomInput
            placeholder="Địa chỉ"
            value={address}
            onChangeText={setAddress}
            icon="location-outline"
          />
           {/* Ngày sinh */}
          <TouchableOpacity
            style={styles.datePicker}
            onPress={() => setShowDatePicker(true)}
          >
            <Text style={styles.dateText}>
              {birthDay ? birthDay.toLocaleDateString("vi-VN") : "Ngày sinh"}
            </Text>
            <Ionicons name="calendar-outline" size={20} color="#999" />
          </TouchableOpacity>

          <CustomDatePicker
            date={birthDay}
            onDateChange={setBirthDay}
            onConfirm={() => setShowDatePicker(false)}
            onCancel={() => setShowDatePicker(false)}
            maximumDate={new Date()}
            minimumDate={new Date(1900, 0, 1)}
            visible={showDatePicker}
          />
           {/* Giới tính */}
          <DropDownPicker
            open={openGender}
            value={gender}
            items={genderItems}
            setOpen={setOpenGender}
            setValue={setGender}
            setItems={setGenderItems}
            placeholder="Giới tính"
            style={styles.dropdown}
            dropDownContainerStyle={styles.dropdownContainer}
          />

          <TouchableOpacity 
            style={[styles.updateButton, isLoading && styles.updateButtonDisabled]}
            onPress={handleUpdateProfile}
            disabled={isLoading}
          >
            <Text style={styles.updateButtonText}>
              {isLoading ? 'Đang xử lý...' : 'Cập nhật'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Modal chọn hành động với avatar */}
      <Modal
        visible={showAvatarModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowAvatarModal(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowAvatarModal(false)}
        >
          <View style={styles.modalContent}>
            <TouchableOpacity
              style={styles.modalOption}
              onPress={viewImage}
            >
              <Ionicons name="eye" size={24} color="#1d1d1f" />
              <Text style={styles.modalOptionText}>Xem ảnh</Text>
            </TouchableOpacity>

            <View style={styles.modalDivider} />

            <TouchableOpacity
              style={styles.modalOption}
              onPress={pickImage}
            >
              <Ionicons name="camera" size={24} color="#1d1d1f" />
              <Text style={styles.modalOptionText}>Chọn ảnh mới</Text>
            </TouchableOpacity>

            <View style={styles.modalDivider} />

            <TouchableOpacity
              style={[styles.modalOption, styles.modalCancel]}
              onPress={() => setShowAvatarModal(false)}
            >
              <Text style={styles.modalCancelText}>Hủy</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Modal xem ảnh lớn */}
      <Modal
        visible={showImageModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowImageModal(false)}
      >
        <View style={styles.imageModalOverlay}>
          <TouchableOpacity
            style={styles.imageModalClose}
            onPress={() => setShowImageModal(false)}
          >
            <Ionicons name="close" size={32} color="#fff" />
          </TouchableOpacity>
          <Image
            source={
              avatar 
                ? { uri: avatar } 
                : require("../../../assets/images/avatar_default.jpg")
            }
            style={styles.imageModalContent}
            resizeMode="contain"
          />
        </View>
      </Modal>
    </SafeAreaView>
  );
}
