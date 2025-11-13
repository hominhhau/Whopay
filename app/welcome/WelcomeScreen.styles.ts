import { StyleSheet } from 'react-native';

const BTN_HEIGHT = 54;

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f2f2f7',
  },
  backgroundImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
    opacity: 0.3,
    zIndex: -1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 28,
    justifyContent: 'center',
  },

  // --- Logo ---
  logoWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 80,
  },
  logo: {
    resizeMode: 'cover',
    width: 300,
    height: 220,
  },

  slogan:{
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 28,
    // justifyContent: 'space-between',
    display: 'flex',
    flexDirection: 'column',
    gap: 50,
  },

  // --- Typography ---
  taglineWrap: {
    gap: 12,
    paddingHorizontal: 4,
  },
  display: {
    fontSize: 23,
    // lineHeight: 36,
    fontWeight: '800',
    color: '#0E0E0E',
    letterSpacing: 0.2,
  },
  highlight: {
    color: '#FF6B62',
  },
  subtext: {
    marginTop: 6,
    fontSize: 14,
    lineHeight: 22,
    color: '#6B7280',
    letterSpacing: 0.2,
  },

  // --- Buttons ---
  buttons: {
    gap: 14,
    marginBottom: 18,
  },
  primaryBtn: {
    height: BTN_HEIGHT,
    borderRadius: 16,
    backgroundColor: '#FF7A6E',
    shadowColor: 'rgba(0,0,0,0.12)',
    shadowOpacity: 1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  secondaryBtn: {
    height: BTN_HEIGHT,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#ECECEC',
    shadowColor: 'rgba(0,0,0,0.06)',
    shadowOpacity: 1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
});
