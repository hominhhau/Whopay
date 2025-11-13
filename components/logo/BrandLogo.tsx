import React from 'react';
import { Image, ImageStyle, StyleProp } from 'react-native';

type BrandLogoProps = {
  style?: StyleProp<ImageStyle>;
};

export default function BrandLogo({ style }: BrandLogoProps) {
  return <Image source={require('@/assets/images/logo_2.png')} resizeMode="contain" style={style} />;
}


