import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  Alert,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../src/constants/colors';
import { useAppStore, TrustedContact } from '../src/store/appStore';

export default function AlertSetupScreen() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const { trustedContacts, alertMessage, setAlertMessage, addTrustedContact, removeTrustedContact } = useAppStore();
  
  const [showAddContact, setShowAddContact] = useState(false);
  const [newContact, setNewContact] = useState({
    name: '',
    phone: '',
    email: '',
    preferredMethod: 'sms' as 'sms' | 'email',
  });

  const getDefaultMessage = () => {
    return i18n.language === 'es'
      ? 'Estoy teniendo un encuentro con las autoridades y puedo necesitar ayuda. Esta es mi ubicación actual.'
      : "I'm having a law-enforcement encounter and may need help. This is my current location.";
  };

  const handleSaveContact = () => {
    if (!newContact.name.trim()) {
      Alert.alert('Error', t('contacts.name') + ' is required');
      return;
    }
    if (newContact.preferredMethod === 'sms' && !newContact.phone.trim()) {
      Alert.alert('Error', t('contacts.phone') + ' is required');
      return;
    }
    if (newContact.preferredMethod === 'email' && !newContact.email.trim()) {
      Alert.alert('Error', t('contacts.email') + ' is required');
      return;
    }

    const contact: TrustedContact = {
      id: Date.now().toString(),
      ...newContact,
    };

    addTrustedContact(contact);
    setNewContact({ name: '', phone: '', email: '', preferredMethod: 'sms' });
    setShowAddContact(false);
  };

  const handleDeleteContact = (id: string) => {
    Alert.alert(
      t('contacts.delete'),
      '',
      [
        { text: t('common.cancel'), style: 'cancel' },
        { text: t('common.delete'), style: 'destructive', onPress: () => removeTrustedContact(id) },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={Colors.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('alert.setup')}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Trusted Contacts Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('alert.selectContacts')}</Text>
          
          {trustedContacts.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="people-outline" size={48} color={Colors.textLight} />
              <Text style={styles.emptyText}>{t('alert.noContacts')}</Text>
            </View>
          ) : (
            trustedContacts.map((contact) => (
              <View key={contact.id} style={styles.contactCard}>
                <View style={styles.contactInfo}>
                  <Text style={styles.contactName}>{contact.name}</Text>
                  <Text style={styles.contactDetail}>
                    {contact.preferredMethod === 'sms' ? contact.phone : contact.email}
                  </Text>
                  <View style={styles.contactBadge}>
                    <Ionicons
                      name={contact.preferredMethod === 'sms' ? 'chatbubble' : 'mail'}
                      size={12}
                      color={Colors.secondary}
                    />
                    <Text style={styles.contactBadgeText}>
                      {contact.preferredMethod === 'sms' ? t('contacts.sms') : t('contacts.emailMethod')}
                    </Text>
                  </View>
                </View>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDeleteContact(contact.id)}
                >
                  <Ionicons name="trash-outline" size={20} color={Colors.danger} />
                </TouchableOpacity>
              </View>
            ))
          )}

          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setShowAddContact(true)}
          >
            <Ionicons name="add-circle" size={24} color={Colors.primary} />
            <Text style={styles.addButtonText}>{t('alert.addContact')}</Text>
          </TouchableOpacity>
        </View>

        {/* Message Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('alert.editMessage')}</Text>
          <TextInput
            style={styles.messageInput}
            multiline
            numberOfLines={4}
            value={alertMessage || getDefaultMessage()}
            onChangeText={setAlertMessage}
            placeholder={getDefaultMessage()}
            placeholderTextColor={Colors.textLight}
          />
          <Text style={styles.messageNote}>
            * Location will be automatically added when sending
          </Text>
        </View>
      </ScrollView>

      {/* Add Contact Modal */}
      <Modal visible={showAddContact} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t('alert.addContact')}</Text>
              <TouchableOpacity onPress={() => setShowAddContact(false)}>
                <Ionicons name="close" size={24} color={Colors.text} />
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.input}
              placeholder={t('contacts.name')}
              placeholderTextColor={Colors.textLight}
              value={newContact.name}
              onChangeText={(text) => setNewContact({ ...newContact, name: text })}
            />

            <TextInput
              style={styles.input}
              placeholder={t('contacts.phone')}
              placeholderTextColor={Colors.textLight}
              keyboardType="phone-pad"
              value={newContact.phone}
              onChangeText={(text) => setNewContact({ ...newContact, phone: text })}
            />

            <TextInput
              style={styles.input}
              placeholder={t('contacts.email')}
              placeholderTextColor={Colors.textLight}
              keyboardType="email-address"
              autoCapitalize="none"
              value={newContact.email}
              onChangeText={(text) => setNewContact({ ...newContact, email: text })}
            />

            <Text style={styles.methodLabel}>{t('contacts.method')}</Text>
            <View style={styles.methodSelector}>
              <TouchableOpacity
                style={[
                  styles.methodOption,
                  newContact.preferredMethod === 'sms' && styles.methodOptionActive,
                ]}
                onPress={() => setNewContact({ ...newContact, preferredMethod: 'sms' })}
              >
                <Ionicons
                  name="chatbubble"
                  size={20}
                  color={newContact.preferredMethod === 'sms' ? Colors.white : Colors.text}
                />
                <Text
                  style={[
                    styles.methodText,
                    newContact.preferredMethod === 'sms' && styles.methodTextActive,
                  ]}
                >
                  {t('contacts.sms')}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.methodOption,
                  newContact.preferredMethod === 'email' && styles.methodOptionActive,
                ]}
                onPress={() => setNewContact({ ...newContact, preferredMethod: 'email' })}
              >
                <Ionicons
                  name="mail"
                  size={20}
                  color={newContact.preferredMethod === 'email' ? Colors.white : Colors.text}
                />
                <Text
                  style={[
                    styles.methodText,
                    newContact.preferredMethod === 'email' && styles.methodTextActive,
                  ]}
                >
                  {t('contacts.emailMethod')}
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.saveButton} onPress={handleSaveContact}>
              <Text style={styles.saveButtonText}>{t('contacts.save')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 16,
  },
  emptyState: {
    alignItems: 'center',
    padding: 30,
    backgroundColor: Colors.surface,
    borderRadius: 12,
  },
  emptyText: {
    marginTop: 12,
    color: Colors.textLight,
    fontSize: 14,
  },
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  contactDetail: {
    fontSize: 14,
    color: Colors.textLight,
    marginTop: 4,
  },
  contactBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    backgroundColor: Colors.secondary + '20',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  contactBadgeText: {
    fontSize: 12,
    color: Colors.secondary,
    marginLeft: 4,
  },
  deleteButton: {
    padding: 8,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    backgroundColor: Colors.primary + '10',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.primary,
    borderStyle: 'dashed',
  },
  addButtonText: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '600',
    color: Colors.primary,
  },
  messageInput: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: Colors.text,
    minHeight: 120,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  messageNote: {
    fontSize: 12,
    color: Colors.textLight,
    marginTop: 8,
    fontStyle: 'italic',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.text,
  },
  input: {
    backgroundColor: Colors.background,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: Colors.text,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  methodLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.text,
    marginBottom: 8,
    marginTop: 8,
  },
  methodSelector: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  methodOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderRadius: 12,
    backgroundColor: Colors.background,
    marginRight: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  methodOptionActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  methodText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '500',
    color: Colors.text,
  },
  methodTextActive: {
    color: Colors.white,
  },
  saveButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
});
