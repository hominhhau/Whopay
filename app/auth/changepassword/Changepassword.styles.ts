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
    textAlign: "left",
  },
  subtitle: {
    fontSize: 14,
    color: "#555",
    textAlign: "left",
    marginBottom: 30,
  },
  input: {
    marginBottom: 16,
  },

  doneBtn: {
    backgroundColor: "#ff7875",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  footer: {
    position: "absolute",
    bottom: 30,
    left: 20,
  },
});
