import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Colors } from '../constants/colors';
import { useSubscription } from '../hooks/useSubscription';
import { Paywall } from './Paywall';

interface SubscriptionGateProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export const SubscriptionGate: React.FC<SubscriptionGateProps> = ({ 
  children, 
  fallback 
}) => {
  const { isLoading, isSubscribed, isTrialing } = useSubscription();
  const [showPaywall, setShowPaywall] = React.useState(false);
  const { i18n } = useTranslation();

  const isSpanish = i18n.language === 'es';

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  // User has active subscription or is in trial
  if (isSubscribed || isTrialing) {
    return <>{children}</>;
  }

  // Show custom fallback or default locked state
  if (fallback) {
    return <>{fallback}</>;
  }

  return (
    <View style={styles.lockedContainer}>
      <View style={styles.lockedContent}>
        <View style={styles.lockIcon}>
          <Ionicons name="lock-closed" size={48} color={Colors.primary} />
        </View>
        <Text style={styles.lockedTitle}>
          {isSpanish ? 'Funci\u00f3n Premium' : 'Premium Feature'}
        </Text>
        <Text style={styles.lockedDescription}>
          {isSpanish 
            ? 'Suscr\u00edbete a SafeSteps Premium para acceder a esta funci\u00f3n.' 
            : 'Subscribe to SafeSteps Premium to access this feature.'}
        </Text>
        <TouchableOpacity 
          style={styles.unlockButton}
          onPress={() => setShowPaywall(true)}
        >
          <Text style={styles.unlockButtonText}>
            {isSpanish ? 'Desbloquear' : 'Unlock'}
          </Text>
        </TouchableOpacity>
      </View>

      <Paywall 
        visible={showPaywall} 
        onClose={() => setShowPaywall(false)} 
      />
    </View>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  lockedContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: Colors.background,
  },
  lockedContent: {
    alignItems: 'center',
    maxWidth: 300,
  },
  lockIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.primary + '15',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  lockedTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 12,
    textAlign: 'center',
  },
  lockedDescription: {
    fontSize: 16,
    color: Colors.textLight,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
  unlockButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 12,
  },
  unlockButtonText: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: '600',
  },
});
