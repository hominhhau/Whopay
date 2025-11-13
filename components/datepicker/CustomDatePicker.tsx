import { Ionicons } from "@expo/vector-icons";
import React, { useState, useEffect } from "react";
import { 
  Modal, 
  StyleSheet, 
  Text, 
  TouchableOpacity, 
  View, 
  ScrollView,
  Dimensions 
} from "react-native";

interface CustomDatePickerProps {
  date: Date;
  onDateChange: (date: Date) => void;
  onConfirm: () => void;
  onCancel: () => void;
  maximumDate?: Date;
  minimumDate?: Date;
  visible: boolean;
}

export default function CustomDatePicker({
  date,
  onDateChange,
  onConfirm,
  onCancel,
  maximumDate = new Date(),
  minimumDate = new Date(1900, 0, 1),
  visible
}: CustomDatePickerProps) {
  const [selectedDate, setSelectedDate] = useState(date);
  const [years, setYears] = useState<number[]>([]);
  const [months, setMonths] = useState<number[]>([]);
  const [days, setDays] = useState<number[]>([]);

  // Generate years array - giới hạn 50 năm gần nhất
  useEffect(() => {
    const currentYear = new Date().getFullYear();
    const startYear = Math.max(currentYear - 50, minimumDate.getFullYear());
    const endYear = Math.min(currentYear, maximumDate.getFullYear());
    
    const yearArray = [];
    for (let year = startYear; year <= endYear; year++) {
      yearArray.push(year);
    }
    setYears(yearArray);
  }, [minimumDate, maximumDate]);

  // Generate months array
  useEffect(() => {
    const monthArray = [];
    for (let month = 1; month <= 12; month++) {
      monthArray.push(month);
    }
    setMonths(monthArray);
  }, []);

  // Generate days array based on selected year and month
  useEffect(() => {
    const daysInMonth = new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 0).getDate();
    const dayArray = [];
    for (let day = 1; day <= daysInMonth; day++) {
      dayArray.push(day);
    }
    setDays(dayArray);
  }, [selectedDate.getFullYear(), selectedDate.getMonth()]);

  const handleDateChange = (type: 'year' | 'month' | 'day', value: number) => {
    const newDate = new Date(selectedDate);
    
    if (type === 'year') {
      newDate.setFullYear(value);
    } else if (type === 'month') {
      newDate.setMonth(value - 1);
    } else if (type === 'day') {
      newDate.setDate(value);
    }

    // Validate date - đảm bảo ngày không vượt quá ngày hiện tại
    const today = new Date();
    const todayDateOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const newDateOnly = new Date(newDate.getFullYear(), newDate.getMonth(), newDate.getDate());
    
    if (newDate >= minimumDate && newDate <= maximumDate && newDateOnly <= todayDateOnly) {
      setSelectedDate(newDate);
      onDateChange(newDate);
    } else if (newDateOnly > todayDateOnly) {
      // Nếu ngày được chọn lớn hơn ngày hiện tại, giữ nguyên ngày cũ
      console.warn('Ngày được chọn không được lớn hơn ngày hiện tại');
    }
  };

  const formatMonth = (month: number) => {
    const monthNames = [
      "Tháng 1", "Tháng 2", "Tháng 3", "Tháng 4", "Tháng 5", "Tháng 6",
      "Tháng 7", "Tháng 8", "Tháng 9", "Tháng 10", "Tháng 11", "Tháng 12"
    ];
    return monthNames[month - 1];
  };

  const renderPickerColumn = (
    data: number[], 
    type: 'year' | 'month' | 'day',
    currentValue: number
  ) => {
    const currentIndex = data.findIndex(item => item === currentValue);
    
    return (
      <ScrollView
        style={styles.pickerColumn}
        showsVerticalScrollIndicator={false}
        snapToInterval={40}
        decelerationRate="fast"
        contentOffset={{ x: 0, y: Math.max(0, (currentIndex - 2) * 40) }}
      >
        {data.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.pickerItem,
              currentValue === item && styles.selectedItem
            ]}
            onPress={() => handleDateChange(type, item)}
          >
            <Text style={[
              styles.pickerText,
              currentValue === item && styles.selectedText
            ]}>
              {type === 'month' ? formatMonth(item) : item}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    );
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onCancel}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <TouchableOpacity onPress={onCancel} style={styles.cancelButton}>
              <Text style={styles.cancelText}>Hủy</Text>
            </TouchableOpacity>
            <Text style={styles.title}>Chọn ngày</Text>
            <TouchableOpacity onPress={onConfirm} style={styles.confirmButton}>
              <Text style={styles.confirmText}>Xong</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.pickerContainer}>
            {renderPickerColumn(years, 'year', selectedDate.getFullYear())}
            {renderPickerColumn(months, 'month', selectedDate.getMonth() + 1)}
            {renderPickerColumn(days, 'day', selectedDate.getDate())}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 34, // Safe area for iPhone
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  cancelButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  cancelText: {
    fontSize: 16,
    color: '#007AFF',
  },
  confirmButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  confirmText: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
  },
  pickerContainer: {
    flexDirection: 'row',
    height: 200,
    paddingHorizontal: 20,
  },
  pickerColumn: {
    flex: 1,
    marginHorizontal: 8,
  },
  pickerItem: {
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    marginVertical: 2,
  },
  selectedItem: {
    backgroundColor: '#007AFF',
  },
  pickerText: {
    fontSize: 16,
    color: '#333',
  },
  selectedText: {
    color: '#fff',
    fontWeight: '600',
  },
});
