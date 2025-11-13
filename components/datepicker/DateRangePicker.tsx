import { Ionicons } from "@expo/vector-icons";
import React, { useState, useEffect } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import CustomDatePicker from "./CustomDatePicker";

interface DateRangePickerProps {
  onDateChange?: (startDate: Date, endDate: Date) => void;
  initialStartDate?: Date;
  initialEndDate?: Date;
}

export default function DateRangePicker({ 
  onDateChange, 
  initialStartDate, 
  initialEndDate 
}: DateRangePickerProps) {
  // Mặc định: từ 30 ngày trước đến ngày hiện tại
  const getDefaultStartDate = () => {
    const date = new Date();
    date.setDate(date.getDate() - 30);
    return date;
  };

  const [fromDate, setFromDate] = useState(initialStartDate || getDefaultStartDate());
  const [toDate, setToDate] = useState(initialEndDate || new Date());
  const [showPicker, setShowPicker] = useState<"from" | "to" | null>(null);

  const handleDateChange = (selectedDate: Date) => {
    console.log('DatePicker selectedDate:', selectedDate);
    
    // Kiểm tra ngày hiện tại - chỉ so sánh ngày, không so sánh giờ
    const today = new Date();
    const todayDateOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const selectedDateOnly = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate());
    
    if (showPicker === "from") {
      // Nếu ngày bắt đầu lớn hơn ngày hiện tại, không cho phép
      if (selectedDateOnly > todayDateOnly) {
        console.warn('Ngày bắt đầu không được lớn hơn ngày hiện tại');
        return;
      }
      // Tạo ngày mới với thời gian local để tránh vấn đề timezone
      const newFromDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate());
      setFromDate(newFromDate);
      // Gọi callback khi thay đổi ngày
      if (onDateChange) {
        onDateChange(newFromDate, toDate);
      }
    }
    if (showPicker === "to") {
      // Nếu ngày kết thúc lớn hơn ngày hiện tại, không cho phép
      if (selectedDateOnly > todayDateOnly) {
        console.warn('Ngày kết thúc không được lớn hơn ngày hiện tại');
        return;
      }
      // Tạo ngày mới với thời gian local để tránh vấn đề timezone
      const newToDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate());
      setToDate(newToDate);
      // Gọi callback khi thay đổi ngày
      if (onDateChange) {
        onDateChange(fromDate, newToDate);
      }
    }
  };

  const handleConfirm = () => {
    setShowPicker(null);
  };

  const handleCancel = () => {
    setShowPicker(null);
  };

  // Gọi callback khi component mount với giá trị mặc định
  useEffect(() => {
    if (onDateChange) {
      onDateChange(fromDate, toDate);
    }
  }, []);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("vi-VN"); // 26/09/2025
  };

  return (
    <View style={styles.container}>
      {/* From */}
      <TouchableOpacity
        style={styles.dateBox}
        onPress={() => setShowPicker("from")}
      >
        <Text style={styles.dateText}>{formatDate(fromDate)}</Text>
        <Ionicons name="calendar-outline" size={22} color="#000" />
      </TouchableOpacity>

      <Text style={styles.separator}>-</Text>

      {/* To */}
      <TouchableOpacity
        style={styles.dateBox}
        onPress={() => setShowPicker("to")}
      >
        <Text style={styles.dateText}>{formatDate(toDate)}</Text>
        <Ionicons name="calendar-outline" size={22} color="#000" />
      </TouchableOpacity>

      <CustomDatePicker
        date={showPicker === "from" ? fromDate : toDate}
        onDateChange={handleDateChange}
        onConfirm={handleConfirm}
        onCancel={handleCancel}
        maximumDate={new Date()}
        minimumDate={new Date(new Date().getFullYear() - 1, 0, 1)}
        visible={!!showPicker}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16, // Thay đổi từ marginTop thành marginBottom
  },
  dateBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 50, // Đồng bộ với StorePicker
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.1)",
    flex: 1,
  },
  dateText: {
    fontSize: 16,
    color: "#1d1d1f",
    marginRight: 8,
    fontWeight: "600",
  },
  separator: {
    marginHorizontal: 12,
    fontWeight: "bold",
    color: "#1d1d1f",
    fontSize: 18,
  },
  picker: {
    height: 250,
    marginTop: 10,
  },
});
