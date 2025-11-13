import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    marginTop: 40,
    marginBottom: 10,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    color: "#555",
    textAlign: "center",
    marginBottom: 30,
  },
  phone: {
    color: "#ff7875",
    fontWeight: "600",
  },
  otpRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 30,
  },
  otpInput: {
    width: 45,
    height: 55,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    textAlign: "center",
    fontSize: 18,
    backgroundColor: "#f9f9f9",
  },
  verifyBtn: {
    backgroundColor: "#ff7875",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  verifyText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  resendWrap: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 20,
  },
  resendText: {
    fontSize: 13,
    color: "#333",
  },
  resendLink: {
    fontSize: 13,
    fontWeight: "600",
    color: "#ff7875",
  },
  timer: {
    fontSize: 12,
    textAlign: "center",
    marginTop: 6,
    color: "#777",
  },
  footer: {
    position: "absolute",
    bottom: 30,
    left: 20,
  },
});
