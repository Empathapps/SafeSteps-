import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ActivityIndicator,
  ScrollView,
  Alert,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { PurchasesPackage } from 'react-native-purchases';
import { Colors } from '../constants/colors';
import { useSubscription } from '../hooks/useSubscription';

interface PaywallProps {
  visible: boolean;
  onClose: () => void;
  onSubscribed?: () => void;
}

export const Paywall: React.FC<PaywallProps> = ({ visible, onClose, onSubscribed }) => {
  const { t, i18n } = useTranslation();
  const {
    isLoading,
    offerings,
    isSubscribed,
    purchase,
    restore,
    error,
  } = useSubscription();
  
  const [isPurchasing, setIsPurchasing] = useState(false);

  const isSpanish = i18n.language === 'es';

  const features = [
    {
      icon: 'warning' as const,
      title: isSpanish ? 'Alertas de Seguridad Ilimitadas' : 'Unlimited Safety Alerts',
      description: isSpanish 
        ? 'Env\u00eda alertas a tus contactos de confianza' 
        : 'Send alerts to your trusted contacts',
    },
    {
      icon: 'people' as const,
      title: isSpanish ? 'Plan de Preparaci\u00f3n Familiar' : 'Family Preparedness Plan',
      description: isSpanish 
        ? 'Protege a tus hijos en cualquier emergencia' 
        : 'Protect your children in any emergency',
    },
    {
      icon: 'document-text' as const,
      title: isSpanish ? 'Gu\u00eda de Derechos' : 'Know Your Rights Guide',
      description: isSpanish 
        ? 'Acceso r\u00e1pido a tus derechos legales' 
        : 'Quick access to your legal rights',
    },
    {
      icon: 'lock-closed' as const,
      title: isSpanish ? 'B\u00f3veda Segura' : 'Secure Vault',
      description: isSpanish 
        ? 'Almacena informaci\u00f3n importante de forma segura' 
        : 'Store important information securely',
    },
  ];

  const handlePurchase = async (pkg: PurchasesPackage) => {
    setIsPurchasing(true);
    const result = await purchase(pkg);
    setIsPurchasing(false);
    
    if (result.success) {
      Alert.alert(
        isSpanish ? '\u00a1Gracias!' : 'Thank You!',
        isSpanish 
          ? 'Tu suscripci\u00f3n est\u00e1 activa. Gracias por apoyar SafeSteps.' 
          : 'Your subscription is now active. Thank you for supporting SafeSteps.',
        [{ text: 'OK', onPress: () => {
          onSubscribed?.();
          onClose();
        }}]
      );
    } else if (result.error && result.error !== 'Purchase was cancelled') {
      Alert.alert(
        isSpanish ? 'Error' : 'Error',
        result.error
      );
    }
  };

  const handleRestore = async () => {
    setIsPurchasing(true);
    const result = await restore();
    setIsPurchasing(false);
    
    if (result.success) {
      Alert.alert(
        isSpanish ? 'Compras Restauradas' : 'Purchases Restored',
        isSpanish 
          ? 'Tu suscripci\u00f3n ha sido restaurada.' 
          : 'Your subscription has been restored.',
        [{ text: 'OK', onPress: () => {
          onSubscribed?.();
          onClose();
        }}]
      );
    } else {
      Alert.alert(
        isSpanish ? 'Sin Compras' : 'No Purchases Found',
        isSpanish 
          ? 'No se encontraron compras anteriores para restaurar.' 
          : 'No previous purchases found to restore.'
      );
    }
  };

  const monthlyPackage = offerings?.availablePackages.find(
    pkg => pkg.identifier === '$rc_monthly' || pkg.packageType === 'MONTHLY'
  );

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={28} color={Colors.text} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Hero Section */}
          <View style={styles.hero}>
            <View style={styles.iconCircle}>
              <Ionicons name="shield-checkmark" size={60} color={Colors.primary} />
            </View>
            <Text style={styles.title}>
              {isSpanish ? 'SafeSteps Premium' : 'SafeSteps Premium'}
            </Text>
            <Text style={styles.subtitle}>
              {isSpanish 
                ? 'Protege a tu familia con todas las funciones' 
                : 'Protect your family with all features'}
            </Text>
          </View>

          {/* Trial Badge */}
          <View style={styles.trialBadge}>
            <Ionicons name="gift" size={20} color={Colors.safeGreen} />
            <Text style={styles.trialText}>
              {isSpanish ? '7 d\u00edas de prueba gratis' : '7-day free trial'}
            </Text>
          </View>

          {/* Features */}
          <View style={styles.features}>
            {features.map((feature, index) => (
              <View key={index} style={styles.featureItem}>
                <View style={styles.featureIcon}>
                  <Ionicons name={feature.icon} size={24} color={Colors.primary} />
                </View>
                <View style={styles.featureText}>
                  <Text style={styles.featureTitle}>{feature.title}</Text>
                  <Text style={styles.featureDescription}>{feature.description}</Text>
                </View>
              </View>
            ))}
          </View>

          {/* Pricing */}
          {isLoading ? (
            <ActivityIndicator size="large" color={Colors.primary} style={styles.loader} />
          ) : (
            <View style={styles.pricing}>
              {monthlyPackage ? (
                <TouchableOpacity
                  style={styles.priceCard}
                  onPress={() => handlePurchase(monthlyPackage)}
                  disabled={isPurchasing}
                >
                  {isPurchasing ? (
                    <ActivityIndicator color={Colors.white} />
                  ) : (
                    <>
                      <Text style={styles.priceLabel}>
                        {isSpanish ? 'Mensual' : 'Monthly'}
                      </Text>
                      <Text style={styles.priceAmount}>
                        {monthlyPackage.product.priceString}
                      </Text>
                      <Text style={styles.priceFrequency}>
                        {isSpanish ? '/mes' : '/month'}
                      </Text>
                      <Text style={styles.trialNote}>
                        {isSpanish 
                          ? 'Despu\u00e9s de 7 d\u00edas de prueba gratis' 
                          : 'After 7-day free trial'}
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={styles.priceCard}
                  onPress={() => {
                    // Fallback for when offerings aren't loaded yet
                    Alert.alert(
                      isSpanish ? 'Cargando...' : 'Loading...',
                      isSpanish 
                        ? 'Por favor espera mientras cargamos los productos.' 
                        : 'Please wait while we load the products.'
                    );
                  }}
                  disabled={isPurchasing}
                >
                  <Text style={styles.priceLabel}>
                    {isSpanish ? 'Mensual' : 'Monthly'}
                  </Text>
                  <Text style={styles.priceAmount}>$1.99</Text>
                  <Text style={styles.priceFrequency}>
                    {isSpanish ? '/mes' : '/month'}
                  </Text>
                  <Text style={styles.trialNote}>
                    {isSpanish 
                      ? 'Despu\u00e9s de 7 d\u00edas de prueba gratis' 
                      : 'After 7-day free trial'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          {/* Restore */}
          <TouchableOpacity
            style={styles.restoreButton}
            onPress={handleRestore}
            disabled={isPurchasing}
          >
            <Text style={styles.restoreText}>
              {isSpanish ? 'Restaurar compras' : 'Restore purchases'}
            </Text>
          </TouchableOpacity>

          {/* Terms */}
          <View style={styles.terms}>
            <Text style={styles.termsText}>
              {isSpanish 
                ? 'La suscripci\u00f3n se renueva autom\u00e1ticamente. Cancela en cualquier momento.' 
                : 'Subscription renews automatically. Cancel anytime.'}
            </Text>
            <View style={styles.termsLinks}>
              <TouchableOpacity onPress={() => Linking.openURL('https://example.com/terms')}>
                <Text style={styles.termsLink}>
                  {isSpanish ? 'T\u00e9rminos' : 'Terms'}
                </Text>
              </TouchableOpacity>
              <Text style={styles.termsSeparator}>|</Text>
              <TouchableOpacity onPress={() => Linking.openURL('https://example.com/privacy')}>
                <Text style={styles.termsLink}>
                  {isSpanish ? 'Privacidad' : 'Privacy'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: 16,
  },
  closeButton: {
    padding: 8,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  hero: {
    alignItems: 'center',
    marginBottom: 24,
  },
  iconCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Colors.primary + '15',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textLight,
    textAlign: 'center',
  },
  trialBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.safeGreenLight,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 24,
    marginBottom: 24,
    alignSelf: 'center',
  },
  trialText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.safeGreen,
    marginLeft: 8,
  },
  features: {
    marginBottom: 24,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 12,
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primary + '15',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  featureText: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 14,
    color: Colors.textLight,
  },
  loader: {
    marginVertical: 24,
  },
  pricing: {
    marginBottom: 16,
  },
  priceCard: {
    backgroundColor: Colors.primary,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
  },
  priceLabel: {
    fontSize: 14,
    color: Colors.white,
    opacity: 0.9,
    marginBottom: 4,
  },
  priceAmount: {
    fontSize: 36,
    fontWeight: '700',
    color: Colors.white,
  },
  priceFrequency: {
    fontSize: 16,
    color: Colors.white,
    opacity: 0.9,
    marginBottom: 8,
  },
  trialNote: {
    fontSize: 12,
    color: Colors.white,
    opacity: 0.8,
  },
  restoreButton: {
    alignItems: 'center',
    padding: 16,
  },
  restoreText: {
    fontSize: 14,
    color: Colors.primary,
    textDecorationLine: 'underline',
  },
  terms: {
    alignItems: 'center',
    paddingBottom: 32,
  },
  termsText: {
    fontSize: 12,
    color: Colors.textLight,
    textAlign: 'center',
    marginBottom: 8,
  },
  termsLinks: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  termsLink: {
    fontSize: 12,
    color: Colors.primary,
  },
  termsSeparator: {
    fontSize: 12,
    color: Colors.textLight,
    marginHorizontal: 8,
  },
});
