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
import { LanguageSelector } from '../src/components/LanguageSelector';

export default function RightsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);
  const [showScreenMode, setShowScreenMode] = useState(false);

  const rights = [
    {
      id: 'silence',
      icon: 'volume-mute' as const,
      title: t('rights.rightToSilence'),
      description: t('rights.rightToSilenceDesc'),
      color: Colors.primary,
    },
    {
      id: 'warrant',
      icon: 'document-text' as const,
      title: t('rights.rightToWarrant'),
      description: t('rights.rightToWarrantDesc'),
      color: Colors.secondary,
    },
    {
      id: 'lawyer',
      icon: 'briefcase' as const,
      title: t('rights.rightToLawyer'),
      description: t('rights.rightToLawyerDesc'),
      color: Colors.accent,
    },
    {
      id: 'sign',
      icon: 'close-circle' as const,
      title: t('rights.doNotSign'),
      description: t('rights.doNotSignDesc'),
      color: Colors.danger,
    },
    {
      id: 'calm',
      icon: 'hand-left' as const,
      title: t('rights.stayCalm'),
      description: t('rights.stayCalmDesc'),
      color: Colors.safeGreen,
    },
  ];

  if (showScreenMode) {
    return (
      <SafeAreaView style={styles.showScreenContainer}>
        <TouchableOpacity
          style={styles.exitShowScreen}
          onPress={() => setShowScreenMode(false)}
        >
          <Ionicons name="close" size={32} color={Colors.white} />
        </TouchableOpacity>
        
        <ScrollView
          style={styles.showScreenScroll}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.showScreenTitle}>{t('rights.title')}</Text>
          
          {rights.map((right) => (
            <View key={right.id} style={styles.showScreenCard}>
              <Text style={styles.showScreenCardTitle}>{right.title}</Text>
              <Text style={styles.showScreenCardDesc}>{right.description}</Text>
            </View>
          ))}
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={Colors.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('rights.title')}</Text>
        <TouchableOpacity
          style={styles.langButton}
          onPress={() => setShowLanguageSelector(true)}
        >
          <Ionicons name="language" size={24} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <TouchableOpacity
          style={styles.showScreenButton}
          onPress={() => setShowScreenMode(true)}
        >
          <Ionicons name="phone-portrait-outline" size={24} color={Colors.primary} />
          <Text style={styles.showScreenButtonText}>{t('rights.showScreen')}</Text>
        </TouchableOpacity>

        {rights.map((right) => (
          <View key={right.id} style={styles.rightCard}>
            <View style={[styles.iconContainer, { backgroundColor: right.color + '20' }]}>
              <Ionicons name={right.icon} size={28} color={right.color} />
            </View>
            <View style={styles.rightContent}>
              <Text style={styles.rightTitle}>{right.title}</Text>
              <Text style={styles.rightDescription}>{right.description}</Text>
            </View>
          </View>
        ))}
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
  langButton: {
    padding: 8,
  },
  scrollView: {
    flex: 1,
    padding: 20,
  },
  showScreenButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary + '15',
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  showScreenButtonText: {
    marginLeft: 10,
    fontSize: 16,
    fontWeight: '600',
    color: Colors.primary,
  },
  rightCard: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  rightContent: {
    flex: 1,
  },
  rightTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 8,
  },
  rightDescription: {
    fontSize: 14,
    color: Colors.textLight,
    lineHeight: 20,
  },
  // Show Screen Mode Styles
  showScreenContainer: {
    flex: 1,
    backgroundColor: Colors.primary,
  },
  exitShowScreen: {
    position: 'absolute',
    top: 60,
    right: 20,
    zIndex: 10,
    padding: 8,
  },
  showScreenScroll: {
    flex: 1,
    padding: 20,
    paddingTop: 60,
  },
  showScreenTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.white,
    textAlign: 'center',
    marginBottom: 30,
  },
  showScreenCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  showScreenCardTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.primary,
    marginBottom: 12,
  },
  showScreenCardDesc: {
    fontSize: 18,
    color: Colors.text,
    lineHeight: 26,
  },
});
