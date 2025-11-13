# Hướng Dẫn Build APK/AAB cho WhoPay App

## 📋 Yêu Cầu Trước Khi Build

1. **Kiểm tra icon đã có:**
   - Icon chính: `assets/images/icon.png` (1024x1024px)
   - Adaptive icon: `assets/images/adaptive-icon.png` (1024x1024px)
   - Các file này đã được cấu hình trong `app.json`

2. **Cài đặt EAS CLI (nếu chưa có):**
   ```bash
   npm install -g eas-cli
   ```

3. **Đăng nhập EAS:**
   ```bash
   eas login
   ```

---

## 🚀 Cách 1: Build APK/AAB bằng EAS Build (Khuyên dùng)

### Bước 1: Cấu hình build profile trong `eas.json`

File `eas.json` đã có sẵn. Bạn có thể thêm profile cho APK:

```json
{
  "build": {
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "autoIncrement": true,
      "android": {
        "buildType": "app-bundle"
      }
    }
  }
}
```

### Bước 2: Build APK (để cài trực tiếp)

```bash
cd whopay
eas build --platform android --profile preview
```

### Bước 3: Build AAB (để upload lên Play Store)

```bash
eas build --platform android --profile production
```

### Bước 4: Tải file về

- EAS sẽ build trên cloud và cung cấp link download
- Hoặc chạy: `eas build:list` để xem danh sách builds
- Tải về và cài vào máy Android

---

## 🔧 Cách 2: Build APK Local (Build tại máy)

### Bước 1: Tạo keystore (chỉ cần làm 1 lần)

```bash
cd whopay/android/app
keytool -genkeypair -v -storetype PKCS12 -keystore my-release-key.keystore -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000
```

**Lưu ý:** Lưu lại password và thông tin keystore!

### Bước 2: Cấu hình keystore trong `android/app/build.gradle`

Thêm vào file `android/app/build.gradle`:

```gradle
android {
    ...
    signingConfigs {
        release {
            if (project.hasProperty('MYAPP_RELEASE_STORE_FILE')) {
                storeFile file(MYAPP_RELEASE_STORE_FILE)
                storePassword MYAPP_RELEASE_STORE_PASSWORD
                keyAlias MYAPP_RELEASE_KEY_ALIAS
                keyPassword MYAPP_RELEASE_KEY_PASSWORD
            }
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release
        }
    }
}
```

### Bước 3: Tạo file `android/gradle.properties`

Thêm thông tin keystore:

```properties
MYAPP_RELEASE_STORE_FILE=my-release-key.keystore
MYAPP_RELEASE_KEY_ALIAS=my-key-alias
MYAPP_RELEASE_STORE_PASSWORD=your-store-password
MYAPP_RELEASE_KEY_PASSWORD=your-key-password
```

### Bước 4: Build APK

```bash
cd whopay
npx expo prebuild --clean
cd android
./gradlew assembleRelease
```

File APK sẽ ở: `android/app/build/outputs/apk/release/app-release.apk`

### Bước 5: Build AAB (cho Play Store)

```bash
cd android
./gradlew bundleRelease
```

File AAB sẽ ở: `android/app/build/outputs/bundle/release/app-release.aab`

---

## 📱 Cài Đặt APK Vào Máy Thật

### Cách 1: Qua USB

1. Bật **Developer Options** trên điện thoại:
   - Vào Settings > About phone
   - Tap 7 lần vào "Build number"

2. Bật **USB Debugging**:
   - Settings > Developer options > USB debugging

3. Kết nối điện thoại qua USB và cài:
   ```bash
   adb install path/to/app-release.apk
   ```

### Cách 2: Copy file APK vào điện thoại

1. Copy file `.apk` vào điện thoại (qua USB, email, cloud...)
2. Mở file APK trên điện thoại
3. Cho phép "Install from unknown sources" nếu được hỏi
4. Cài đặt

---

## ✅ Kiểm Tra Icon

Icon sẽ tự động được áp dụng từ:
- `assets/images/icon.png` - Icon chính
- `assets/images/adaptive-icon.png` - Adaptive icon (Android 8.0+)

**Lưu ý:** Đảm bảo các file icon có kích thước:
- Icon: 1024x1024px
- Adaptive icon: 1024x1024px (foreground image)

---

## 🐛 Xử Lý Lỗi Thường Gặp

### Lỗi: "Keystore file not found"
- Kiểm tra đường dẫn keystore trong `gradle.properties`
- Đảm bảo file keystore tồn tại

### Lỗi: "Build failed"
- Chạy `npx expo prebuild --clean` trước khi build
- Kiểm tra Java/JDK đã cài đặt đúng chưa

### Icon không hiển thị
- Kiểm tra file icon tồn tại tại đường dẫn trong `app.json`
- Chạy `npx expo prebuild --clean` để regenerate native code

---

## 📝 Lưu Ý Quan Trọng

1. **Keystore:** Giữ file keystore cẩn thận! Mất keystore = không thể update app trên Play Store
2. **Version:** Tăng version trong `app.json` trước mỗi lần build mới
3. **Testing:** Test kỹ trên máy thật trước khi publish

---

## 🔗 Tài Liệu Tham Khảo

- [Expo EAS Build Docs](https://docs.expo.dev/build/introduction/)
- [Android App Bundle](https://developer.android.com/guide/app-bundle)

