import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import * as Location from 'expo-location';
import * as SMS from 'expo-sms';
import * as MailComposer from 'expo-mail-composer';
import { Colors } from '../constants/colors';
import { useAppStore } from '../store/appStore';

const FIRST_CHECKIN_DELAY = 10 * 60 * 1000; // 10 minutes
const SUBSEQUENT_CHECKIN_DELAY = 5 * 60 * 1000; // 5 minutes

// Emergency context types
export type EmergencyContext = 'police' | 'leave';

interface EmergencyOption {
  id: EmergencyContext;
  icon: keyof typeof Ionicons.glyphMap;
  label: { en: string; es: string };
  description: { en: string; es: string };
  message: { en: string; es: string };
  buttonLabel: { en: string; es: string };
  color: string;
}

const EMERGENCY_OPTIONS: EmergencyOption[] = [
  {
    id: 'police',
    icon: 'shield',
    label: { en: 'Police Encounter', es: 'Encuentro Policial' },
    description: { en: 'Law enforcement situation', es: 'Situación con autoridades' },
    message: {
      en: "I'm having a law-enforcement encounter and may need help. This is my current location.",
      es: "Estoy teniendo un encuentro con las autoridades y puedo necesitar ayuda. Esta es mi ubicación actual."
    },
    buttonLabel: { en: 'POLICE ENCOUNTER', es: 'ENCUENTRO POLICIAL' },
    color: '#2C3E50', // Deep slate/navy blue - official and calm
  },
  {
    id: 'leave',
    icon: 'exit-outline',
    label: { en: 'I need to leave', es: 'Necesito irme' },
    description: { en: 'Uncomfortable situation, need a safe exit', es: 'Situación incómoda, necesito salir' },
    message: {
      en: "Hey, can you call me? I need an excuse to leave. Here's where I am.",
      es: "Oye, ¿puedes llamarme? Necesito una excusa para irme. Aquí es donde estoy."
    },
    buttonLabel: { en: 'I NEED TO LEAVE', es: 'NECESITO IRME' },
    color: Colors.secondary, // Teal
  },
];

export const SafetyAlertButton: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { trustedContacts, alertMessage } = useAppStore();
  const [isSending, setIsSending] = useState(false);
  const [alertSent, setAlertSent] = useState(false);
  
  // Emergency context
  const [selectedContext, setSelectedContext] = useState<EmergencyContext>('police');
  const [showContextSelector, setShowContextSelector] = useState(false);
  
  // Active Signal State
  const [isActiveSignal, setIsActiveSignal] = useState(false);
  const [showCheckIn, setShowCheckIn] = useState(false);
  const [timeToNextCheckIn, setTimeToNextCheckIn] = useState(0);
  const [isFirstCheckIn, setIsFirstCheckIn] = useState(true);
  
  const checkInTimerRef = useRef<NodeJS.Timeout | null>(null);
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const isSpanish = i18n.language === 'es';
  
  const currentOption = EMERGENCY_OPTIONS.find(opt => opt.id === selectedContext) || EMERGENCY_OPTIONS[0];

  const getMessage = () => {
    // Use custom message if set, otherwise use context-specific default
    if (alertMessage) return alertMessage;
    return isSpanish ? currentOption.message.es : currentOption.message.en;
  };

  // Format time as MM:SS
  const formatTime = (ms: number) => {
    const totalSeconds = Math.max(0, Math.floor(ms / 1000));
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  // Start the check-in timer
  const startCheckInTimer = (delay: number) => {
    if (checkInTimerRef.current) clearTimeout(checkInTimerRef.current);
    if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);

    const endTime = Date.now() + delay;
    setTimeToNextCheckIn(delay);

    countdownIntervalRef.current = setInterval(() => {
      const remaining = endTime - Date.now();
      if (remaining <= 0) {
        if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
        setTimeToNextCheckIn(0);
      } else {
        setTimeToNextCheckIn(remaining);
      }
    }, 1000);

    checkInTimerRef.current = setTimeout(() => {
      setShowCheckIn(true);
    }, delay);
  };

  const stopAllTimers = () => {
    if (checkInTimerRef.current) {
      clearTimeout(checkInTimerRef.current);
      checkInTimerRef.current = null;
    }
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
  };

  const handleStopAlert = () => {
    setShowCheckIn(false);
    setIsActiveSignal(false);
    setAlertSent(false);
    setIsFirstCheckIn(true);
    stopAllTimers();
  };

  const handleKeepActive = () => {
    setShowCheckIn(false);
    setIsFirstCheckIn(false);
    startCheckInTimer(SUBSEQUENT_CHECKIN_DELAY);
  };

  useEffect(() => {
    return () => {
      stopAllTimers();
    };
  }, []);

  const sendAlert = async () => {
    if (trustedContacts.length === 0) {
      Alert.alert(
        isSpanish ? 'Sin Contactos' : 'No Contacts',
        isSpanish ? 'Agrega contactos de confianza primero' : 'Add trusted contacts first',
        [{ text: 'OK' }]
      );
      return;
    }

    Alert.alert(
      isSpanish ? '¿Enviar Alerta?' : 'Send Alert?',
      isSpanish 
        ? 'Esto notificará a tus contactos de confianza con tu ubicación.'
        : 'This will notify your trusted contacts with your location.',
      [
        { text: isSpanish ? 'Cancelar' : 'Cancel', style: 'cancel' },
        {
          text: isSpanish ? 'Enviar' : 'Send',
          style: 'destructive',
          onPress: performSendAlert,
        },
      ]
    );
  };

  const performSendAlert = async () => {
    setIsSending(true);

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          isSpanish ? 'Permiso Requerido' : 'Permission Required',
          isSpanish ? 'Se necesita permiso de ubicación' : 'Location permission is needed'
        );
        setIsSending(false);
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const { latitude, longitude } = location.coords;
      const mapsUrl = `https://maps.google.com/?q=${latitude},${longitude}`;
      const timestamp = new Date().toLocaleString();

      const message = getMessage();
      const fullMessage = `${message}\n\n${mapsUrl}\n\nTime: ${timestamp}`;

      // Send to SMS contacts
      const smsContacts = trustedContacts.filter((c) => c.preferredMethod === 'sms');
      if (smsContacts.length > 0) {
        const isAvailable = await SMS.isAvailableAsync();
        if (isAvailable) {
          await SMS.sendSMSAsync(
            smsContacts.map((c) => c.phone),
            fullMessage
          );
        }
      }

      // Send to email contacts
      const emailContacts = trustedContacts.filter((c) => c.preferredMethod === 'email');
      if (emailContacts.length > 0) {
        const isAvailable = await MailComposer.isAvailableAsync();
        if (isAvailable) {
          await MailComposer.composeAsync({
            recipients: emailContacts.map((c) => c.email),
            subject: isSpanish ? 'Alerta de Seguridad' : 'Safety Alert',
            body: fullMessage,
          });
        }
      }

      setAlertSent(true);
      setIsActiveSignal(true);
      setIsFirstCheckIn(true);
      startCheckInTimer(FIRST_CHECKIN_DELAY);
      
    } catch (error) {
      console.error('Error sending alert:', error);
      Alert.alert(isSpanish ? 'Error' : 'Error', String(error));
    } finally {
      setIsSending(false);
    }
  };

  const handleContextSelect = (context: EmergencyContext) => {
    setSelectedContext(context);
    setShowContextSelector(false);
  };

  // Active Signal View
  if (isActiveSignal) {
    return (
      <View style={styles.activeSignalContainer}>
        <View style={[styles.button, styles.buttonActive, { backgroundColor: currentOption.color }]}>
          <View style={styles.pulseIndicator} />
          <Ionicons name="radio" size={36} color={Colors.white} />
          <Text style={styles.activeTitle}>
            {isSpanish ? 'Alerta Activa' : 'Alert Active'}
          </Text>
          <Text style={styles.activeSubtitle}>
            {isSpanish ? 'Tus contactos han sido notificados' : 'Your contacts have been notified'}
          </Text>
        </View>
        
        <View style={styles.countdownContainer}>
          <Ionicons name="time-outline" size={20} color={Colors.primary} />
          <Text style={styles.countdownLabel}>
            {isSpanish ? 'Próximo check-in en' : 'Next check-in in'}
          </Text>
          <Text style={styles.countdownTime}>{formatTime(timeToNextCheckIn)}</Text>
        </View>

        <TouchableOpacity style={styles.stopButton} onPress={handleStopAlert}>
          <Ionicons name="checkmark-circle" size={20} color={Colors.safeGreen} />
          <Text style={styles.stopButtonText}>
            {isSpanish ? 'Estoy bien — detener alerta' : "I'm okay — stop alert"}
          </Text>
        </TouchableOpacity>

        {/* Check-In Modal */}
        <Modal visible={showCheckIn} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalIcon}>
                <Ionicons name="help-circle" size={60} color={Colors.primary} />
              </View>
              <Text style={styles.modalTitle}>
                {isSpanish ? '¿Todo bien?' : 'Everything okay?'}
              </Text>
              <Text style={styles.modalSubtitle}>
                {isSpanish ? 'Tu alerta sigue activa' : 'Your alert is still active'}
              </Text>
              
              <TouchableOpacity style={styles.modalButtonPrimary} onPress={handleStopAlert}>
                <Ionicons name="checkmark-circle" size={24} color={Colors.white} />
                <Text style={styles.modalButtonPrimaryText}>
                  {isSpanish ? 'Estoy bien — detener' : "I'm okay — stop alert"}
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.modalButtonSecondary} onPress={handleKeepActive}>
                <Ionicons name="radio" size={20} color={currentOption.color} />
                <Text style={[styles.modalButtonSecondaryText, { color: currentOption.color }]}>
                  {isSpanish ? 'Mantener activa' : 'Keep alert active'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>
    );
  }

  return (
    <View style={styles.mainContainer}>
      {/* Primary Alert Button */}
      <TouchableOpacity
        style={[styles.button, { backgroundColor: currentOption.color }, isSending && styles.buttonDisabled]}
        onPress={sendAlert}
        disabled={isSending}
        activeOpacity={0.8}
      >
        {isSending ? (
          <>
            <ActivityIndicator size="large" color={Colors.white} />
            <Text style={styles.buttonText}>{isSpanish ? 'Enviando...' : 'Sending...'}</Text>
          </>
        ) : (
          <>
            <Ionicons name={currentOption.icon} size={48} color={Colors.white} />
            <Text style={styles.buttonText}>
              {isSpanish ? currentOption.buttonLabel.es : currentOption.buttonLabel.en}
            </Text>
          </>
        )}
      </TouchableOpacity>

      {/* Hint Text */}
      <Text style={styles.hintText}>
        {isSpanish 
          ? 'Notifica a tus contactos de confianza con tu ubicación.'
          : 'Notifies your trusted contacts with your location.'}
      </Text>

      {/* Context Selector Button */}
      <TouchableOpacity
        style={styles.contextButton}
        onPress={() => setShowContextSelector(true)}
      >
        <Ionicons name="list" size={18} color={Colors.primary} />
        <Text style={styles.contextButtonText}>
          {isSpanish ? '¿Cuál es tu emergencia?' : "What's your emergency?"}
        </Text>
        <Ionicons name="chevron-down" size={18} color={Colors.primary} />
      </TouchableOpacity>

      {/* Context Selector Modal */}
      <Modal visible={showContextSelector} transparent animationType="slide">
        <View style={styles.contextModalOverlay}>
          <View style={styles.contextModalContent}>
            <View style={styles.contextModalHeader}>
              <Text style={styles.contextModalTitle}>
                {isSpanish ? 'Seleccionar Emergencia' : 'Select Emergency'}
              </Text>
              <TouchableOpacity onPress={() => setShowContextSelector(false)}>
                <Ionicons name="close" size={24} color={Colors.text} />
              </TouchableOpacity>
            </View>

            {EMERGENCY_OPTIONS.map((option) => (
              <TouchableOpacity
                key={option.id}
                style={[
                  styles.contextOption,
                  selectedContext === option.id && styles.contextOptionSelected,
                  selectedContext === option.id && { borderColor: option.color },
                ]}
                onPress={() => handleContextSelect(option.id)}
              >
                <View style={[styles.contextOptionIcon, { backgroundColor: option.color + '20' }]}>
                  <Ionicons name={option.icon} size={28} color={option.color} />
                </View>
                <View style={styles.contextOptionText}>
                  <Text style={styles.contextOptionLabel}>
                    {isSpanish ? option.label.es : option.label.en}
                  </Text>
                  <Text style={styles.contextOptionDesc}>
                    {isSpanish ? option.description.es : option.description.en}
                  </Text>
                </View>
                {selectedContext === option.id && (
                  <Ionicons name="checkmark-circle" size={24} color={option.color} />
                )}
              </TouchableOpacity>
            ))}

            <Text style={styles.contextNote}>
              {isSpanish 
                ? 'Cada opción envía un mensaje diferente a tus contactos.'
                : 'Each option sends a different message to your contacts.'}
            </Text>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    alignItems: 'center',
    width: '100%',
  },
  button: {
    backgroundColor: Colors.alertRed,
    paddingVertical: 30,
    paddingHorizontal: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    minHeight: 140,
    width: '100%',
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonActive: {
    position: 'relative',
    overflow: 'hidden',
  },
  buttonText: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: '700',
    marginTop: 12,
    textAlign: 'center',
  },
  hintText: {
    fontSize: 14,
    color: Colors.textLight,
    marginTop: 12,
    textAlign: 'center',
  },
  contextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    paddingVertical: 12,
    paddingHorizontal: 20,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  contextButtonText: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '500',
    marginHorizontal: 8,
  },
  // Active Signal Styles
  activeSignalContainer: {
    alignItems: 'center',
    width: '100%',
  },
  pulseIndicator: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.white,
  },
  activeTitle: {
    color: Colors.white,
    fontSize: 22,
    fontWeight: '700',
    marginTop: 10,
  },
  activeSubtitle: {
    color: Colors.white,
    fontSize: 14,
    opacity: 0.9,
    marginTop: 6,
    textAlign: 'center',
  },
  countdownContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginTop: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  countdownLabel: {
    fontSize: 14,
    color: Colors.textLight,
    marginLeft: 8,
  },
  countdownTime: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.primary,
    marginLeft: 8,
  },
  stopButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    paddingVertical: 12,
    paddingHorizontal: 20,
    backgroundColor: Colors.safeGreenLight,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.safeGreen,
  },
  stopButtonText: {
    color: Colors.safeGreen,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  // Check-in Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: Colors.surface,
    borderRadius: 24,
    padding: 30,
    width: '100%',
    maxWidth: 340,
    alignItems: 'center',
  },
  modalIcon: {
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: 14,
    color: Colors.textLight,
    marginBottom: 24,
    textAlign: 'center',
  },
  modalButtonPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.safeGreen,
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    width: '100%',
    marginBottom: 12,
  },
  modalButtonPrimaryText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  modalButtonSecondary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.background,
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    width: '100%',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  modalButtonSecondaryText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  // Context Selector Modal
  contextModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  contextModalContent: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 40,
  },
  contextModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  contextModalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.text,
  },
  contextOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    backgroundColor: Colors.background,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  contextOptionSelected: {
    backgroundColor: Colors.surface,
  },
  contextOptionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  contextOptionText: {
    flex: 1,
  },
  contextOptionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
  },
  contextOptionDesc: {
    fontSize: 13,
    color: Colors.textLight,
  },
  contextNote: {
    fontSize: 12,
    color: Colors.textLight,
    textAlign: 'center',
    marginTop: 8,
    fontStyle: 'italic',
  },
});
