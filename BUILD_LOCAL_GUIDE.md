# 🛠️ Hướng Dẫn Build APK/AAB Local - Chi Tiết Từng Bước

## 📋 Yêu Cầu Trước Khi Bắt Đầu

1. **Java JDK** (version 17 hoặc 11) - Kiểm tra:
   ```bash
   java -version
   ```

2. **Android Studio** (để có Android SDK và Build Tools)

3. **Node.js và npm** đã cài đặt

4. **Đã cài dependencies:**
   ```bash
   cd whopay
   npm install
   ```

---

## 🔐 BƯỚC 1: Tạo Release Keystore (Chỉ làm 1 lần)

### 1.1. Mở Terminal/PowerShell và di chuyển vào thư mục android/app

```bash
cd whopay/android/app
```

### 1.2. Tạo keystore file

Chạy lệnh sau (thay thế thông tin trong ngoặc `<>`):

```bash
keytool -genkeypair -v -storetype PKCS12 -keystore whopay-release-key.keystore -alias whopay-key-alias -keyalg RSA -keysize 2048 -validity 10000
```

**Bạn sẽ được hỏi các thông tin sau:**

```
Enter keystore password: [Nhập password - LƯU LẠI!]
Re-enter new password: [Nhập lại password]
What is your first and last name?
  [Unknown]:  WhoPay
What is the name of your organizational unit?
  [Unknown]:  Development
What is the name of your organization?
  [Unknown]:  WhoSystem
What is the name of your City or Locality?
  [Unknown]:  Ho Chi Minh
What is the name of your State or Province?
  [Unknown]:  Ho Chi Minh
What is the two-letter country code for this unit?
  [Unknown]:  VN
Is CN=WhoPay, OU=Development, O=WhoSystem, L=Ho Chi Minh, ST=Ho Chi Minh, C=VN correct?
  [no]:  yes

Enter key password for <whopay-key-alias>
        (RETURN if same as keystore password): [Nhấn Enter nếu giống password keystore]
```

**⚠️ QUAN TRỌNG:** 
- Lưu lại **password** và **alias name** (whopay-key-alias)
- File `whopay-release-key.keystore` sẽ được tạo trong `android/app/`
- **KHÔNG BAO GIỜ** commit file keystore lên Git!

### 1.3. Kiểm tra file đã tạo

```bash
dir whopay-release-key.keystore
```

Bạn sẽ thấy file `whopay-release-key.keystore` trong thư mục `android/app/`

---

## ⚙️ BƯỚC 2: Cấu Hình Keystore trong Gradle

### 2.1. Tạo file `android/keystore.properties`

Tạo file mới tại: `whopay/android/keystore.properties`

**Nội dung file:**

```properties
storePassword=YOUR_KEYSTORE_PASSWORD
keyPassword=YOUR_KEY_PASSWORD
keyAlias=whopay-key-alias
storeFile=app/whopay-release-key.keystore
```

**Thay thế:**
- `YOUR_KEYSTORE_PASSWORD` = password bạn đã nhập khi tạo keystore
- `YOUR_KEY_PASSWORD` = password của key (thường giống keystore password)

**Ví dụ:**
```properties
storePassword=mySecurePassword123
keyPassword=mySecurePassword123
keyAlias=whopay-key-alias
storeFile=app/whopay-release-key.keystore
```

### 2.2. Thêm keystore.properties vào .gitignore

Mở file `.gitignore` ở thư mục gốc (nếu chưa có thì tạo mới) và thêm:

```
# Keystore files
*.keystore
android/keystore.properties
```

### 2.3. Cập nhật `android/app/build.gradle`

Mở file `whopay/android/app/build.gradle` và tìm phần `android {` (khoảng dòng 89).

**Tìm và sửa phần `signingConfigs`:**

```gradle
signingConfigs {
    debug {
        storeFile file('debug.keystore')
        storePassword 'android'
        keyAlias 'androiddebugkey'
        keyPassword 'android'
    }
    // THÊM PHẦN NÀY:
    release {
        def keystorePropertiesFile = rootProject.file("keystore.properties")
        def keystoreProperties = new Properties()
        if (keystorePropertiesFile.exists()) {
            keystoreProperties.load(new FileInputStream(keystorePropertiesFile))
            storeFile file(keystoreProperties['storeFile'])
            storePassword keystoreProperties['storePassword']
            keyAlias keystoreProperties['keyAlias']
            keyPassword keystoreProperties['keyPassword']
        }
    }
}
```

**Sửa phần `buildTypes` để dùng release signing:**

Tìm phần:
```gradle
buildTypes {
    debug {
        signingConfig signingConfigs.debug
    }
    release {
        // Caution! In production, you need to generate your own keystore file.
        // see https://reactnative.dev/docs/signed-apk-android.
        signingConfig signingConfigs.debug  // ← SỬA DÒNG NÀY
        shrinkResources (findProperty('android.enableShrinkResourcesInReleaseBuilds')?.toBoolean() ?: false)
        minifyEnabled enableProguardInReleaseBuilds
        proguardFiles getDefaultProguardFile("proguard-android.txt"), "proguard-rules.pro"
        crunchPngs (findProperty('android.enablePngCrunchInReleaseBuilds')?.toBoolean() ?: true)
    }
}
```

**Đổi thành:**
```gradle
buildTypes {
    debug {
        signingConfig signingConfigs.debug
    }
    release {
        signingConfig signingConfigs.release  // ← ĐỔI THÀNH release
        shrinkResources (findProperty('android.enableShrinkResourcesInReleaseBuilds')?.toBoolean() ?: false)
        minifyEnabled enableProguardInReleaseBuilds
        proguardFiles getDefaultProguardFile("proguard-android.txt"), "proguard-rules.pro"
        crunchPngs (findProperty('android.enablePngCrunchInReleaseBuilds')?.toBoolean() ?: true)
    }
}
```

---

## 🔨 BƯỚC 3: Prebuild (Tạo Native Code)

### 3.1. Di chuyển về thư mục gốc dự án

```bash
cd whopay
```

### 3.2. Chạy prebuild để generate native code

```bash
npx expo prebuild --clean
```

Lệnh này sẽ:
- Tạo lại thư mục `android/` với cấu hình mới nhất
- Áp dụng icon và các cấu hình từ `app.json`
- Mất khoảng 2-5 phút

**⚠️ Lưu ý:** Nếu bạn đã chỉnh sửa `build.gradle`, bạn cần chỉnh lại sau khi chạy prebuild!

---

## 📦 BƯỚC 4: Build APK (Để Cài Trực Tiếp)

### 4.1. Di chuyển vào thư mục android

```bash
cd android
```

### 4.2. Build APK Release

**Trên Windows (PowerShell):**
```bash
.\gradlew assembleRelease
```

**Trên Mac/Linux:**
```bash
./gradlew assembleRelease
```

**Quá trình build:**
- Lần đầu sẽ tải dependencies (có thể mất 10-15 phút)
- Các lần sau sẽ nhanh hơn (2-5 phút)
- Bạn sẽ thấy progress bar và log

### 4.3. Tìm file APK đã build

Sau khi build xong, file APK sẽ ở:

```
whopay/android/app/build/outputs/apk/release/app-release.apk
```

**Kích thước file:** Thường từ 20-50 MB

### 4.4. Kiểm tra file APK

```bash
# Windows
dir app\build\outputs\apk\release\app-release.apk

# Mac/Linux
ls -lh app/build/outputs/apk/release/app-release.apk
```

---

## 📦 BƯỚC 5: Build AAB (Để Upload Play Store)

### 5.1. Vẫn trong thư mục android

```bash
cd android
```

### 5.2. Build AAB Release

**Trên Windows (PowerShell):**
```bash
.\gradlew bundleRelease
```

**Trên Mac/Linux:**
```bash
./gradlew bundleRelease
```

### 5.3. Tìm file AAB đã build

File AAB sẽ ở:

```
whopay/android/app/build/outputs/bundle/release/app-release.aab
```

**Kích thước file:** Thường từ 15-40 MB (nhỏ hơn APK)

---

## 📱 BƯỚC 6: Cài APK Vào Máy Android

### Cách 1: Qua USB (ADB)

1. **Bật Developer Options trên điện thoại:**
   - Vào **Settings** > **About phone**
   - Tap 7 lần vào **"Build number"**
   - Quay lại Settings, sẽ thấy **Developer options**

2. **Bật USB Debugging:**
   - Vào **Settings** > **Developer options**
   - Bật **USB debugging**

3. **Kết nối điện thoại qua USB**

4. **Kiểm tra kết nối:**
   ```bash
   adb devices
   ```
   Nếu thấy device ID nghĩa là đã kết nối thành công

5. **Cài APK:**
   ```bash
   adb install whopay/android/app/build/outputs/apk/release/app-release.apk
   ```

### Cách 2: Copy File APK

1. **Copy file APK vào điện thoại:**
   - Qua USB: Kéo thả file vào thư mục Download
   - Qua email: Gửi file APK cho chính mình
   - Qua cloud: Upload lên Google Drive/Dropbox

2. **Trên điện thoại:**
   - Mở file APK (thường trong Downloads)
   - Cho phép **"Install from unknown sources"** nếu được hỏi
   - Tap **Install**
   - Tap **Open** sau khi cài xong

---

## ✅ Kiểm Tra Icon App

Sau khi cài đặt, kiểm tra:
- ✅ Icon app hiển thị đúng trên màn hình home
- ✅ Tên app: "whopay"
- ✅ App chạy được bình thường

Icon được lấy từ:
- `assets/images/icon.png` - Icon chính
- `assets/images/adaptive-icon.png` - Adaptive icon (Android 8.0+)

---

## 🐛 Xử Lý Lỗi Thường Gặp

### Lỗi 1: "keystore.properties not found"

**Nguyên nhân:** File `keystore.properties` chưa được tạo hoặc sai đường dẫn

**Giải pháp:**
- Kiểm tra file tồn tại tại `whopay/android/keystore.properties`
- Kiểm tra đường dẫn trong file: `storeFile=app/whopay-release-key.keystore`

### Lỗi 2: "Keystore was tampered with, or password was incorrect"

**Nguyên nhân:** Password sai

**Giải pháp:**
- Kiểm tra lại password trong `keystore.properties`
- Đảm bảo không có khoảng trắng thừa

### Lỗi 3: "Task :app:bundleRelease FAILED"

**Nguyên nhân:** Có thể do thiếu dependencies hoặc cấu hình sai

**Giải pháp:**
```bash
cd android
.\gradlew clean
cd ..
npx expo prebuild --clean
cd android
.\gradlew bundleRelease
```

### Lỗi 4: "SDK location not found"

**Nguyên nhân:** Android SDK chưa được cấu hình

**Giải pháp:**
1. Mở Android Studio
2. Vào **File** > **Settings** > **Appearance & Behavior** > **System Settings** > **Android SDK**
3. Copy đường dẫn SDK (thường là `C:\Users\YourName\AppData\Local\Android\Sdk`)
4. Tạo file `android/local.properties`:
   ```properties
   sdk.dir=C:\\Users\\YourName\\AppData\\Local\\Android\\Sdk
   ```

### Lỗi 5: Build chậm hoặc bị treo

**Giải pháp:**
- Tăng memory cho Gradle trong `gradle.properties`:
  ```properties
  org.gradle.jvmargs=-Xmx4096m -XX:MaxMetaspaceSize=1024m
  ```
- Build offline (nếu đã có dependencies):
  ```bash
  .\gradlew assembleRelease --offline
  ```

---

## 📝 Checklist Trước Khi Build

- [ ] Đã tạo release keystore
- [ ] Đã tạo file `keystore.properties`
- [ ] Đã cập nhật `build.gradle` với signing config
- [ ] Đã thêm keystore vào `.gitignore`
- [ ] Icon files tồn tại (`icon.png`, `adaptive-icon.png`)
- [ ] Đã chạy `npx expo prebuild --clean`
- [ ] Đã test app trên máy ảo/thiết bị trước khi build release

---

## 🔄 Build Lại Sau Khi Sửa Code

Sau khi sửa code, để build lại:

```bash
cd whopay
npx expo prebuild --clean  # Chỉ cần nếu sửa app.json hoặc native config
cd android
.\gradlew clean            # Xóa build cũ
.\gradlew assembleRelease  # Build APK mới
```

---

## 📊 So Sánh APK vs AAB

| Tiêu chí | APK | AAB |
|----------|-----|-----|
| **Mục đích** | Cài trực tiếp vào máy | Upload lên Play Store |
| **Kích thước** | Lớn hơn (20-50 MB) | Nhỏ hơn (15-40 MB) |
| **Cài đặt** | Trực tiếp | Qua Play Store |
| **Tối ưu** | Không | Có (Google tối ưu theo device) |

---

## 🎯 Tóm Tắt Lệnh Nhanh

```bash
# 1. Prebuild
cd whopay
npx expo prebuild --clean

# 2. Build APK
cd android
.\gradlew assembleRelease

# 3. Build AAB
.\gradlew bundleRelease

# 4. Cài APK qua USB
adb install app\build\outputs\apk\release\app-release.apk
```

---

## 📞 Hỗ Trợ

Nếu gặp vấn đề, kiểm tra:
1. Log chi tiết trong terminal
2. File `android/app/build/outputs/logs/`
3. Đảm bảo đã cài đủ dependencies: `npm install`

**Chúc bạn build thành công! 🎉**

