import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f2f2f7", // Apple's system background color
  },
   backgroundImage: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: "100%",
    height: "100%",
    opacity: 0.3, // Make background subtle
  },
  headerContainer: {
    backgroundColor: "rgba(255, 255, 255, 0.8)", // Glass effect background
    backdropFilter: "blur(20px)", // Glass blur effect
    height: 80,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
   borderRadius:24,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  titleHeader: {
    color: "#1d1d1f", // Apple's dark text
    fontSize: 20,
    fontWeight: "700",
    letterSpacing: -0.5,
  },
  notificationIcon: {
    backgroundColor: "rgba(255, 255, 255, 0.6)",
    borderRadius: 20,
    padding: 8,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  sectionTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: "#1d1d1f",
    marginHorizontal: 20,
    marginTop: 32,
    marginBottom: 16,
    letterSpacing: -0.8,
  },
  glassCard: {
    backgroundColor: "rgba(255, 255, 255, 0.85)",
    borderRadius: 20,
    padding: 20,
    marginHorizontal: 20,
    marginVertical: 8,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 12,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.4)",
  },
  filterContainer: {
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 20, // Thêm margin bottom để tránh đè lên
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.4)",
    zIndex: 1, // Đảm bảo filter container ở trên
  },
  invoiceListWrapper: {
    flex: 1,
    backgroundColor: "transparent",
  },
  invoiceListContainer: {
    flex: 1,
    backgroundColor: "transparent",
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  scrollContentContainer: {
    flexGrow: 1,
    paddingBottom: 20, // Thêm padding bottom để có không gian cuộn
  },
});
