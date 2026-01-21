import React, { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import '../src/i18n';
import { useTranslation } from 'react-i18next';
import { useAppStore } from '../src/store/appStore';
import { Colors } from '../src/constants/colors';
import { SubscriptionProvider } from '../src/context/SubscriptionContext';

export default function RootLayout() {
  const [isLoading, setIsLoading] = useState(true);
  const { loadFromStorage, language } = useAppStore();
  const { i18n } = useTranslation();

  useEffect(() => {
    const initialize = async () => {
      await loadFromStorage();
      setIsLoading(false);
    };
    initialize();
  }, []);

  useEffect(() => {
    if (language) {
      i18n.changeLanguage(language);
    }
  }, [language]);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <SubscriptionProvider>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: Colors.background },
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen name="onboarding" />
          <Stack.Screen name="home" />
          <Stack.Screen name="alert-setup" />
          <Stack.Screen name="family-plan" />
          <Stack.Screen name="rights" />
          <Stack.Screen name="legal-resources" />
          <Stack.Screen name="vault" />
          <Stack.Screen name="settings" />
          <Stack.Screen name="contacts" />
          <Stack.Screen name="subscription" />
        </Stack>
      </SubscriptionProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
});
