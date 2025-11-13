import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';

interface CircleButtonProps {
  onPress: () => void;
  size?: number; // đường kính nút
  backgroundColor?: string;
  iconColor?: string;
  iconSize?: number;
}

export default function CircleButton({
  onPress,
  size = 50,
  backgroundColor = '#333',
  iconColor = '#fff',
  iconSize = 24,
}: CircleButtonProps) {
  return (
    <TouchableOpacity
      style={[styles.button, { width: size, height: size, borderRadius: size / 2, backgroundColor }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Ionicons name="chevron-back" size={iconSize} color={iconColor} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
