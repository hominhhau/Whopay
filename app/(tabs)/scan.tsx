import { useEffect, useRef, useState } from "react";
import { Text, View, TouchableOpacity, ActivityIndicator, StyleSheet, Animated, Easing } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { WebView } from "react-native-webview";
import { SafeAreaView } from "react-native-safe-area-context";
import { useIsFocused } from "@react-navigation/native";

export default function ScanScreen() {
	const isFocused = useIsFocused();
	const [permission, requestPermission] = useCameraPermissions();
	const [scannedUrl, setScannedUrl] = useState<string | null>(null);
	const [webLoading, setWebLoading] = useState<boolean>(true);
	const [webError, setWebError] = useState<string | null>(null);

	const scanAnim = useRef(new Animated.Value(0)).current;
	useEffect(() => {
		const run = () => {
			Animated.loop(
				Animated.sequence([
					Animated.timing(scanAnim, { toValue: 1, duration: 1800, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
					Animated.timing(scanAnim, { toValue: 0, duration: 1800, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
				])
			).start();
		};
		run();
		return () => scanAnim.stopAnimation();
	}, [scanAnim]);

	const hasPermission = permission?.granted ?? null;

	const fixUrl = (url: string): string => {
		let fixed = url.trim();
		
		// Sửa lỗi "wwhokiot" thành "whokiot"
		fixed = fixed.replace(/wwhokiot/i, 'whokiot');
		
		// Sửa lỗi "verrify" thành "verify"
		fixed = fixed.replace(/verrify-invoice/i, 'verify-invoice');
		
		return fixed;
	};

	const normalizeUrl = (raw: string) => {
		const trimmed = raw.trim();
		let url = trimmed;
		
		// Sửa lỗi URL trước khi normalize
		url = fixUrl(url);
		
		if (/^https?:\/\//i.test(url)) return url;
		if (/^[\w.-]+\.[a-z]{2,}([/:?#].*)?$/i.test(url)) return `https://${url}`;
		return url;
	};

	const handleBarCodeScanned = ({ data }: { data: string }) => {
		const url = normalizeUrl(data);
		console.log("QR scanned URL:", url);
		setWebError(null);
		setScannedUrl(url);
	};

	if (hasPermission === null) {
		return (
			<View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fff" }}>
				<ActivityIndicator size="large" color="#000" />
				<Text style={{ marginTop: 12 }}>Đang xin quyền camera…</Text>
			</View>
		);
	}

	if (hasPermission === false) {
		return (
			<View style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: 16, backgroundColor: "#fff" }}>
				<Text style={{ textAlign: "center", marginBottom: 12 }}>
					Cần quyền truy cập camera để quét mã QR.
				</Text>
				<TouchableOpacity
					onPress={requestPermission}
					style={{ backgroundColor: "#111", paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8 }}
				>
					<Text style={{ color: "#fff" }}>Cho phép camera</Text>
				</TouchableOpacity>
			</View>
		);
	}

	// If we have a scanned URL, render it in a WebView
	if (scannedUrl) {
		return (
			<SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
				<View style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#eee", backgroundColor: "#fff" }}>
					<TouchableOpacity
						onPress={() => {
							setScannedUrl(null);
							setWebLoading(true);
							setWebError(null);
						}}
						style={{ paddingVertical: 8, paddingHorizontal: 12, backgroundColor: "#111", borderRadius: 8 }}
					>
						<Text style={{ color: "#fff" }}>Quét lại</Text>
					</TouchableOpacity>
					<Text style={{ marginLeft: 12, fontWeight: "600", fontSize: 16 }} numberOfLines={1}>Xem hóa đơn</Text>
				</View>
				<View style={{ flex: 1 }}>
					<WebView
						source={{ uri: scannedUrl }}
						startInLoadingState
						onLoadStart={() => setWebLoading(true)}
						onLoadEnd={() => setWebLoading(false)}
						onError={(e) => {
							setWebLoading(false);
							setWebError(e.nativeEvent?.description || "Không thể tải trang");
						}}
						originWhitelist={["*"]}
						setSupportMultipleWindows={false}
						mixedContentMode="always"
						allowFileAccess
						allowUniversalAccessFromFileURLs
						javaScriptEnabled
						domStorageEnabled
					/>
					{webLoading ? (
						<View style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0, justifyContent: "center", alignItems: "center", backgroundColor: "#fff" }}>
							<ActivityIndicator size="large" color="#000" />
							<Text style={{ marginTop: 8 }}>Đang tải hóa đơn…</Text>
						</View>
					) : null}
					{webError ? (
						<View style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0, justifyContent: "center", alignItems: "center", paddingHorizontal: 16, backgroundColor: "#fff" }}>
							<Text style={{ textAlign: "center" }}>Không thể tải: {webError}</Text>
							<Text style={{ marginTop: 8, color: "#666", textAlign: "center" }}>{scannedUrl}</Text>
						</View>
					) : null}
				</View>
			</SafeAreaView>
		);
	}

	return (
		<View style={{ flex: 1, backgroundColor: "#000" }}>
			<CameraView
				onBarcodeScanned={handleBarCodeScanned}
				barcodeScannerSettings={{
					barcodeTypes: ["qr"],
				}}
				style={{ flex: 1 }}
				active={isFocused}
			/>
			{/* No gray mask; only corner brackets + scan line + caption */}
			<View style={StyleSheet.absoluteFillObject} pointerEvents="none">
				<View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
					<Text style={{ position: "absolute", top: 150, left: 16, right: 16, textAlign: "center", color: "#fff", fontSize: 18, fontWeight: "600" }}>
						Quét mã QR để kiểm tra hóa đơn
					</Text>
					<View style={{ width: 260, height: 260, position: "relative" }}>
						{/* Moving scan line */}
						<Animated.View
							style={{
								position: "absolute",
								left: 0,
								right: 0,
								height: 2,
								backgroundColor: "#22c55e",
								transform: [{ translateY: scanAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 260] }) }],
								opacity: 0.9,
							}}
						/>
						{/* Corner brackets */}
						<View style={{ position: "absolute", top: 0, left: 0, width: 28, height: 28 }}>
							<View style={{ position: "absolute", top: 0, left: 0, width: 24, height: 4, backgroundColor: "#22c55e", borderTopLeftRadius: 4 }} />
							<View style={{ position: "absolute", top: 0, left: 0, width: 4, height: 24, backgroundColor: "#22c55e", borderTopLeftRadius: 4 }} />
						</View>
						<View style={{ position: "absolute", top: 0, right: 0, width: 28, height: 28 }}>
							<View style={{ position: "absolute", top: 0, right: 0, width: 24, height: 4, backgroundColor: "#22c55e", borderTopRightRadius: 4 }} />
							<View style={{ position: "absolute", top: 0, right: 0, width: 4, height: 24, backgroundColor: "#22c55e", borderTopRightRadius: 4 }} />
						</View>
						<View style={{ position: "absolute", bottom: 0, left: 0, width: 28, height: 28 }}>
							<View style={{ position: "absolute", bottom: 0, left: 0, width: 24, height: 4, backgroundColor: "#22c55e", borderBottomLeftRadius: 4 }} />
							<View style={{ position: "absolute", bottom: 0, left: 0, width: 4, height: 24, backgroundColor: "#22c55e", borderBottomLeftRadius: 4 }} />
						</View>
						<View style={{ position: "absolute", bottom: 0, right: 0, width: 28, height: 28 }}>
							<View style={{ position: "absolute", bottom: 0, right: 0, width: 24, height: 4, backgroundColor: "#22c55e", borderBottomRightRadius: 4 }} />
							<View style={{ position: "absolute", bottom: 0, right: 0, width: 4, height: 24, backgroundColor: "#22c55e", borderBottomRightRadius: 4 }} />
						</View>
					</View>
					<Text style={{ marginTop: 12, color: "#fff", textAlign: "center", fontSize: 16 }}>Hướng camera vào mã QR để quét</Text>
				</View>
			</View>
			{/* Controls area reserved (add actions here if needed) */}
		</View>
	);
}
