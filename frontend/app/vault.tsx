import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import * as SecureStore from 'expo-secure-store';
import { Colors } from '../src/constants/colors';

interface VaultData {
  emergencyContacts: string;
  attorneyInfo: string;
  aNumber: string;
  familyNotes: string;
}

const VAULT_KEY = 'safesteps_vault';

export default function VaultScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  
  const [vaultData, setVaultData] = useState<VaultData>({
    emergencyContacts: '',
    attorneyInfo: '',
    aNumber: '',
    familyNotes: '',
  });
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadVaultData();
  }, []);

  const loadVaultData = async () => {
    try {
      const data = await SecureStore.getItemAsync(VAULT_KEY);
      if (data) {
        setVaultData(JSON.parse(data));
      }
    } catch (error) {
      console.error('Error loading vault data:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveVaultData = async () => {
    try {
      await SecureStore.setItemAsync(VAULT_KEY, JSON.stringify(vaultData));
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (error) {
      console.error('Error saving vault data:', error);
      Alert.alert(t('common.error'), 'Failed to save data');
    }
  };

  const updateField = (field: keyof VaultData, value: string) => {
    setVaultData({ ...vaultData, [field]: value });
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={Colors.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t('vault.title')}</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Privacy Notice */}
          <View style={styles.warningCard}>
            <Ionicons name="lock-closed" size={24} color={Colors.safeGreen} />
            <Text style={styles.warningText}>{t('vault.warning')}</Text>
          </View>

          <View style={styles.sharedWarningCard}>
            <Ionicons name="alert-circle" size={20} color={Colors.warning} />
            <Text style={styles.sharedWarningText}>{t('vault.sharedDeviceWarning')}</Text>
          </View>

          {/* Emergency Contacts */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="call" size={20} color={Colors.primary} />
              <Text style={styles.sectionTitle}>{t('vault.emergencyContacts')}</Text>
            </View>
            <TextInput
              style={[styles.input, styles.multilineInput]}
              multiline
              numberOfLines={4}
              placeholder="Name: John Doe\nPhone: (555) 123-4567\n\nName: Jane Smith\nPhone: (555) 987-6543"
              placeholderTextColor={Colors.textLight}
              value={vaultData.emergencyContacts}
              onChangeText={(text) => updateField('emergencyContacts', text)}
            />
          </View>

          {/* Attorney Information */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="briefcase" size={20} color={Colors.primary} />
              <Text style={styles.sectionTitle}>{t('vault.attorneyInfo')}</Text>
            </View>
            <TextInput
              style={[styles.input, styles.multilineInput]}
              multiline
              numberOfLines={4}
              placeholder="Attorney Name:\nPhone:\nAddress:\nCase Number:"
              placeholderTextColor={Colors.textLight}
              value={vaultData.attorneyInfo}
              onChangeText={(text) => updateField('attorneyInfo', text)}
            />
          </View>

          {/* A-Number */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="card" size={20} color={Colors.primary} />
              <Text style={styles.sectionTitle}>{t('vault.aNumber')}</Text>
            </View>
            <TextInput
              style={styles.input}
              placeholder="A-123-456-789"
              placeholderTextColor={Colors.textLight}
              value={vaultData.aNumber}
              onChangeText={(text) => updateField('aNumber', text)}
              autoCapitalize="characters"
            />
          </View>

          {/* Family Notes */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="document-text" size={20} color={Colors.primary} />
              <Text style={styles.sectionTitle}>{t('vault.familyNotes')}</Text>
            </View>
            <TextInput
              style={[styles.input, styles.largeMultilineInput]}
              multiline
              numberOfLines={6}
              placeholder="Important notes for your family..."
              placeholderTextColor={Colors.textLight}
              value={vaultData.familyNotes}
              onChangeText={(text) => updateField('familyNotes', text)}
            />
          </View>

          <View style={{ height: 100 }} />
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.saveButton, saved && styles.saveButtonSuccess]}
            onPress={saveVaultData}
          >
            {saved ? (
              <>
                <Ionicons name="checkmark" size={24} color={Colors.white} />
                <Text style={styles.saveButtonText}>{t('vault.saved')}</Text>
              </>
            ) : (
              <>
                <Ionicons name="save" size={24} color={Colors.white} />
                <Text style={styles.saveButtonText}>{t('vault.save')}</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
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
  warningCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Colors.safeGreenLight,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  warningText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 14,
    color: Colors.text,
    lineHeight: 20,
  },
  sharedWarningCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.warning + '20',
    padding: 12,
    borderRadius: 12,
    marginBottom: 20,
  },
  sharedWarningText: {
    flex: 1,
    marginLeft: 10,
    fontSize: 13,
    color: Colors.text,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginLeft: 10,
  },
  input: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  multilineInput: {
    minHeight: 120,
    textAlignVertical: 'top',
  },
  largeMultilineInput: {
    minHeight: 160,
    textAlignVertical: 'top',
  },
  footer: {
    padding: 20,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
  },
  saveButtonSuccess: {
    backgroundColor: Colors.safeGreen,
  },
  saveButtonText: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 10,
  },
});
