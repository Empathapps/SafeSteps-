import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useAppStore } from '../src/store/appStore';
import { Colors } from '../src/constants/colors';

export default function IndexScreen() {
  const router = useRouter();
  const { onboardingComplete } = useAppStore();

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (onboardingComplete) {
        router.replace('/home');
      } else {
        router.replace('/onboarding');
      }
    }, 100);

    return () => clearTimeout(timeout);
  }, [onboardingComplete]);

  return <View style={styles.container} />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
});
