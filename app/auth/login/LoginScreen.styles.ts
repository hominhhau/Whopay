import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ff7875",
  },
  header: {
    alignItems: "center",
    marginTop: 150,
  },
  headerText: {
    fontSize: 25,
    color: "#fff",
    fontWeight: "600",
    letterSpacing: 1.2,
  },
  brand: {
    fontSize: 28,
    fontWeight: "bold",
  },
  formWrapper: {
    flex: 1,
    backgroundColor: "#fff",
    marginTop: 70,
    borderTopLeftRadius: 50,
    borderTopRightRadius: 50,
    padding: 30,
  },
  title: {
    fontSize: 30,
    fontWeight: "bold",
    marginBottom: 16,
    textAlign: "center",
  },
  input: {
    marginBottom: 16,
  },
  errorText: {
    color: "#ff4757",
    fontSize: 12,
    marginTop: 4,
    marginLeft: 4,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 12,
  },
  rememberWrap: {
    flexDirection: "row",
    alignItems: "center",
  },
  rememberText: {
    marginLeft: 6,
    fontSize: 13,
    color: "#333",
  },
  forgot: {
    fontSize: 13,
    color: "#ff7875",
  },
  loginBtn: {
    backgroundColor: "#ff7875",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  registerRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
  },
  registerText: {
    fontSize: 14,
    color: "#333",
  },
  registerLink: {
    color: "#ff7875",
    fontWeight: "600",
  },
  footer: {
    position: "absolute",
    bottom: 40, // cách đáy 40px
    left: 20, // cách lề trái 20px
  },
});
