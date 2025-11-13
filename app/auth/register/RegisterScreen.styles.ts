import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ff7875",
  },
  keyboardContainer: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
  },
  header: {
    padding: 20,
    marginTop: 40,
  },
  headerText: {
    fontSize: 30,
    color: "#fff",
    fontWeight: "600",
  },
  brand: {
    fontSize: 20,
    fontWeight: "bold",
  },
  formWrapper: {
    flex: 1,
    backgroundColor: "#fff",
    marginTop: 40,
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
  registerBtn: {
    backgroundColor: "#ff7875",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  loginBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },

  loginRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
  },
  loginText: {
    textAlign: "center",
    fontSize: 14,
    color: "#333",
  },
  loginLink: {
    color: "#ff7875",
    fontWeight: "600",
  },
  footer: {
    position: "absolute",
    bottom: 40, // cách đáy 40px
    left: 20, // cách lề trái 20px
  },
});
