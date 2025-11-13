import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  headerContainer: {
    backgroundColor: "#ff7875",
    height: 60,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 15,
  },
  titleHeader: {
    fontWeight: "600",
    color: "#fff",
    fontSize: 18,
  },
  contentContainer: {
    display: "flex",
    flexDirection: "column",
    gap: 15,
    padding: 24,
  },
  fieldContainer: {
    display: "flex",
    flexDirection: "column",
    gap: 15,
  },
  warningContainer: {
    flexDirection: "row",
    display: "flex",
    gap: 10,
  },
  buttonContainer: {
   
  },
  button: {
    backgroundColor: "#ff7875",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 20,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "600",
  },
});
