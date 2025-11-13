import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";

interface CustomProductListProps {
  image: string;
  title: string;
  quantity: number;
  price: string;
}

const CustomProductList: React.FC<CustomProductListProps> = ({
  image,
  title,
  quantity,
  price,
}) => {
  return (
    <View style={styles.container}>
      {/* Ảnh sản phẩm */}
      <Image source={{ uri: image }} style={styles.image} />

      {/* Thông tin sản phẩm */}
      <View style={styles.infoContainer}>
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>

        <View style={styles.row}>
          <Text style={styles.quantity}>Số lượng: {quantity}</Text>
          <Text style={styles.price}>{price}</Text>
        </View>
      </View>
    </View>
  );
};

export default CustomProductList;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 10,
    marginVertical: 6,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 3,
  },
  image: {
    width: 60,
    height: 60,
    borderRadius: 8,
  },
  infoContainer: {
    flex: 1,
    marginLeft: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
  },
  quantity: {
    fontSize: 14,
    color: "#555",
  },
  price: {
    fontSize: 15,
    fontWeight: "600",
    color: "#555",
  },
});
