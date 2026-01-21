import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../src/constants/colors';
import { useAppStore } from '../src/store/appStore';
import { LanguageSelector } from '../src/components/LanguageSelector';
import { useSubscriptionContext } from '../src/context/SubscriptionContext';

export default function SettingsScreen() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const { language } = useAppStore();
  const { isSubscribed, isTrialing } = useSubscriptionContext();
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);

  const isSpanish = i18n.language === 'es';

  const getLanguageName = () => {
    return language === 'es' ? 'Español' : 'English';
  };

  const getSubscriptionStatus = () => {
    if (isSubscribed) {
      return isTrialing 
        ? (isSpanish ? 'Prueba Activa' : 'Trial Active')
        : (isSpanish ? 'Premium' : 'Premium');
    }
    return isSpanish ? 'No Suscrito' : 'Not Subscribed';
  };

  const settingsItems = [
    {
      id: 'subscription',
      icon: 'star' as const,
      title: isSpanish ? 'Suscripción' : 'Subscription',
      value: getSubscriptionStatus(),
      onPress: () => router.push('/subscription'),
      highlight: !isSubscribed,
    },
    {
      id: 'language',
      icon: 'language' as const,
      title: t('settings.language'),
      value: getLanguageName(),
      onPress: () => setShowLanguageSelector(true),
    },
    {
      id: 'contacts',
      icon: 'people' as const,
      title: t('settings.contacts'),
      onPress: () => router.push('/alert-setup'),
    },
    {
      id: 'exportPlan',
      icon: 'document' as const,
      title: t('settings.exportPlan'),
      onPress: () => router.push('/family-plan'),
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={Colors.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('settings.title')}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          {settingsItems.map((item, index) => (
            <TouchableOpacity
              key={item.id}
              style={[
                styles.settingsItem,
                index === settingsItems.length - 1 && styles.settingsItemLast,
              ]}
              onPress={item.onPress}
            >
              <View style={styles.settingsItemLeft}>
                <View style={styles.iconContainer}>
                  <Ionicons name={item.icon} size={22} color={Colors.primary} />
                </View>
                <Text style={styles.settingsItemTitle}>{item.title}</Text>
              </View>
              <View style={styles.settingsItemRight}>
                {item.value && <Text style={styles.settingsItemValue}>{item.value}</Text>}
                <Ionicons name="chevron-forward" size={20} color={Colors.textLight} />
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.privacySection}>
          <View style={styles.privacyHeader}>
            <Ionicons name="shield-checkmark" size={24} color={Colors.safeGreen} />
            <Text style={styles.privacyTitle}>{t('settings.privacy')}</Text>
          </View>
          <Text style={styles.privacyText}>{t('settings.privacyText')}</Text>
        </View>

        <View style={styles.appInfo}>
          <Text style={styles.appName}>{t('app.name')}</Text>
          <Text style={styles.appVersion}>Version 1.0.0</Text>
        </View>
      </ScrollView>

      <LanguageSelector
        visible={showLanguageSelector}
        onClose={() => setShowLanguageSelector(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
  },
  scrollView: {
    flex: 1,
    padding: 20,
  },
  section: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 24,
  },
  settingsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  settingsItemLast: {
    borderBottomWidth: 0,
  },
  settingsItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: Colors.primary + '15',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  settingsItemTitle: {
    fontSize: 16,
    color: Colors.text,
  },
  settingsItemRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingsItemValue: {
    fontSize: 14,
    color: Colors.textLight,
    marginRight: 8,
  },
  privacySection: {
    backgroundColor: Colors.safeGreenLight,
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
  },
  privacyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  privacyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.safeGreen,
    marginLeft: 10,
  },
  privacyText: {
    fontSize: 14,
    color: Colors.text,
    lineHeight: 22,
  },
  appInfo: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  appName: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.primary,
  },
  appVersion: {
    fontSize: 14,
    color: Colors.textLight,
    marginTop: 4,
  },
});
