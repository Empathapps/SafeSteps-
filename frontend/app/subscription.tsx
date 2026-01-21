import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../src/constants/colors';
import { useSubscriptionContext } from '../src/context/SubscriptionContext';
import { Paywall } from '../src/components/Paywall';

export default function SubscriptionScreen() {
  const router = useRouter();
  const { i18n } = useTranslation();
  const {
    isLoading,
    isSubscribed,
    isTrialing,
    expirationDate,
    managementURL,
    restore,
    refresh,
  } = useSubscriptionContext();

  const [showPaywall, setShowPaywall] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);

  const isSpanish = i18n.language === 'es';

  const formatDate = (date: Date | null) => {
    if (!date) return 'N/A';
    return date.toLocaleDateString(isSpanish ? 'es-ES' : 'en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handleRestore = async () => {
    setIsRestoring(true);
    const result = await restore();
    setIsRestoring(false);
    
    if (result.success) {
      Alert.alert(
        isSpanish ? 'Compras Restauradas' : 'Purchases Restored',
        isSpanish 
          ? 'Tu suscripci\u00f3n ha sido restaurada.' 
          : 'Your subscription has been restored.'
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

  const handleManageSubscription = () => {
    if (managementURL) {
      Linking.openURL(managementURL);
    } else {
      Alert.alert(
        isSpanish ? 'Administrar Suscripci\u00f3n' : 'Manage Subscription',
        isSpanish 
          ? 'Puedes administrar tu suscripci\u00f3n en la configuraci\u00f3n de tu dispositivo.' 
          : 'You can manage your subscription in your device settings.'
      );
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={Colors.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {isSpanish ? 'Suscripci\u00f3n' : 'Subscription'}
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Status Card */}
        <View style={[styles.statusCard, isSubscribed && styles.statusCardActive]}>
          <View style={styles.statusIcon}>
            <Ionicons
              name={isSubscribed ? 'checkmark-circle' : 'lock-closed'}
              size={48}
              color={isSubscribed ? Colors.safeGreen : Colors.textLight}
            />
          </View>
          <Text style={styles.statusTitle}>
            {isSubscribed
              ? (isSpanish ? 'SafeSteps Premium' : 'SafeSteps Premium')
              : (isSpanish ? 'Sin Suscripci\u00f3n' : 'No Subscription')}
          </Text>
          <Text style={styles.statusSubtitle}>
            {isSubscribed
              ? (isTrialing
                  ? (isSpanish ? 'Per\u00edodo de prueba activo' : 'Trial period active')
                  : (isSpanish ? 'Suscripci\u00f3n activa' : 'Active subscription'))
              : (isSpanish ? 'Suscr\u00edbete para desbloquear todas las funciones' : 'Subscribe to unlock all features')}
          </Text>
          {isSubscribed && expirationDate && (
            <View style={styles.expirationBadge}>
              <Ionicons name="calendar" size={16} color={Colors.primary} />
              <Text style={styles.expirationText}>
                {isSpanish ? 'Expira: ' : 'Expires: '}{formatDate(expirationDate)}
              </Text>
            </View>
          )}
        </View>

        {/* Actions */}
        {isSubscribed ? (
          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={handleManageSubscription}
            >
              <Ionicons name="settings-outline" size={24} color={Colors.primary} />
              <View style={styles.actionText}>
                <Text style={styles.actionTitle}>
                  {isSpanish ? 'Administrar Suscripci\u00f3n' : 'Manage Subscription'}
                </Text>
                <Text style={styles.actionSubtitle}>
                  {isSpanish ? 'Cambiar plan o cancelar' : 'Change plan or cancel'}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={Colors.textLight} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={refresh}
            >
              <Ionicons name="refresh" size={24} color={Colors.primary} />
              <View style={styles.actionText}>
                <Text style={styles.actionTitle}>
                  {isSpanish ? 'Actualizar Estado' : 'Refresh Status'}
                </Text>
                <Text style={styles.actionSubtitle}>
                  {isSpanish ? 'Verificar suscripci\u00f3n' : 'Check subscription status'}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={Colors.textLight} />
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.subscribeButton}
              onPress={() => setShowPaywall(true)}
            >
              <Ionicons name="star" size={24} color={Colors.white} />
              <Text style={styles.subscribeButtonText}>
                {isSpanish ? 'Suscribirse Ahora' : 'Subscribe Now'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.restoreButton}
              onPress={handleRestore}
              disabled={isRestoring}
            >
              {isRestoring ? (
                <ActivityIndicator size="small" color={Colors.primary} />
              ) : (
                <>
                  <Ionicons name="refresh" size={20} color={Colors.primary} />
                  <Text style={styles.restoreButtonText}>
                    {isSpanish ? 'Restaurar Compras' : 'Restore Purchases'}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* Features List */}
        <View style={styles.featuresSection}>
          <Text style={styles.featuresTitle}>
            {isSpanish ? 'Incluido en Premium' : 'Included in Premium'}
          </Text>
          {[
            { icon: 'warning', text: isSpanish ? 'Alertas de seguridad ilimitadas' : 'Unlimited safety alerts' },
            { icon: 'people', text: isSpanish ? 'Plan de preparaci\u00f3n familiar' : 'Family preparedness plan' },
            { icon: 'document-text', text: isSpanish ? 'Gu\u00eda de derechos multiling\u00fce' : 'Multi-language rights guide' },
            { icon: 'lock-closed', text: isSpanish ? 'B\u00f3veda segura de informaci\u00f3n' : 'Secure information vault' },
            { icon: 'call', text: isSpanish ? 'Directorio de recursos legales' : 'Legal resources directory' },
          ].map((feature, index) => (
            <View key={index} style={styles.featureItem}>
              <Ionicons name={feature.icon as any} size={20} color={Colors.safeGreen} />
              <Text style={styles.featureText}>{feature.text}</Text>
            </View>
          ))}
        </View>

        {/* Pricing Info */}
        <View style={styles.pricingInfo}>
          <Text style={styles.pricingText}>
            {isSpanish
              ? '$1.99/mes despu\u00e9s de 7 d\u00edas de prueba gratis. Cancela en cualquier momento.'
              : '$1.99/month after 7-day free trial. Cancel anytime.'}
          </Text>
        </View>
      </ScrollView>

      <Paywall
        visible={showPaywall}
        onClose={() => setShowPaywall(false)}
        onSubscribed={() => refresh()}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
  content: {
    flex: 1,
    padding: 20,
  },
  statusCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statusCardActive: {
    borderColor: Colors.safeGreen,
    backgroundColor: Colors.safeGreenLight,
  },
  statusIcon: {
    marginBottom: 16,
  },
  statusTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 8,
  },
  statusSubtitle: {
    fontSize: 14,
    color: Colors.textLight,
    textAlign: 'center',
  },
  expirationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: Colors.primary + '15',
    borderRadius: 16,
  },
  expirationText: {
    fontSize: 12,
    color: Colors.primary,
    marginLeft: 6,
  },
  actions: {
    marginBottom: 24,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  actionText: {
    flex: 1,
    marginLeft: 16,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  actionSubtitle: {
    fontSize: 12,
    color: Colors.textLight,
    marginTop: 2,
  },
  subscribeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    padding: 18,
    borderRadius: 12,
    marginBottom: 16,
  },
  subscribeButtonText: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 10,
  },
  restoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
  },
  restoreButtonText: {
    color: Colors.primary,
    fontSize: 14,
    marginLeft: 8,
  },
  featuresSection: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
  },
  featuresTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 16,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureText: {
    fontSize: 14,
    color: Colors.text,
    marginLeft: 12,
  },
  pricingInfo: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  pricingText: {
    fontSize: 12,
    color: Colors.textLight,
    textAlign: 'center',
  },
});
