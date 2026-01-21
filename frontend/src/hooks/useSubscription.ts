import { useState, useEffect, useCallback } from 'react';
import { CustomerInfo, PurchasesOffering, PurchasesPackage } from 'react-native-purchases';
import {
  initializeRevenueCat,
  getCustomerInfo,
  hasActiveSubscription,
  getOfferings,
  purchasePackage,
  restorePurchases,
  isInTrialPeriod,
  getSubscriptionExpirationDate,
  ENTITLEMENT_ID,
} from '../services/revenuecat';

interface SubscriptionState {
  isInitialized: boolean;
  isLoading: boolean;
  isSubscribed: boolean;
  isTrialing: boolean;
  customerInfo: CustomerInfo | null;
  offerings: PurchasesOffering | null;
  expirationDate: Date | null;
  error: string | null;
}

export const useSubscription = () => {
  const [state, setState] = useState<SubscriptionState>({
    isInitialized: false,
    isLoading: true,
    isSubscribed: false,
    isTrialing: false,
    customerInfo: null,
    offerings: null,
    expirationDate: null,
    error: null,
  });

  // Initialize RevenueCat and fetch initial data
  const initialize = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      
      await initializeRevenueCat();
      
      const [customerInfo, offerings, isSubscribed, isTrialing, expirationDate] = await Promise.all([
        getCustomerInfo(),
        getOfferings(),
        hasActiveSubscription(),
        isInTrialPeriod(),
        getSubscriptionExpirationDate(),
      ]);

      setState({
        isInitialized: true,
        isLoading: false,
        isSubscribed,
        isTrialing,
        customerInfo,
        offerings,
        expirationDate,
        error: null,
      });
    } catch (error: any) {
      console.error('Failed to initialize subscription:', error);
      setState(prev => ({
        ...prev,
        isInitialized: true,
        isLoading: false,
        error: error.message || 'Failed to initialize',
      }));
    }
  }, []);

  // Refresh subscription status
  const refresh = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, isLoading: true }));
      
      const [customerInfo, isSubscribed, isTrialing, expirationDate] = await Promise.all([
        getCustomerInfo(),
        hasActiveSubscription(),
        isInTrialPeriod(),
        getSubscriptionExpirationDate(),
      ]);

      setState(prev => ({
        ...prev,
        isLoading: false,
        isSubscribed,
        isTrialing,
        customerInfo,
        expirationDate,
        error: null,
      }));
    } catch (error: any) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: error.message || 'Failed to refresh',
      }));
    }
  }, []);

  // Purchase a package
  const purchase = useCallback(async (packageToPurchase: PurchasesPackage) => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const result = await purchasePackage(packageToPurchase);
      
      if (result.success && result.customerInfo) {
        const isSubscribed = typeof result.customerInfo.entitlements.active[ENTITLEMENT_ID] !== 'undefined';
        const entitlement = result.customerInfo.entitlements.active[ENTITLEMENT_ID];
        
        setState(prev => ({
          ...prev,
          isLoading: false,
          isSubscribed,
          isTrialing: entitlement?.periodType === 'TRIAL',
          customerInfo: result.customerInfo!,
          expirationDate: entitlement?.expirationDate ? new Date(entitlement.expirationDate) : null,
        }));
        
        return { success: true };
      } else {
        setState(prev => ({
          ...prev,
          isLoading: false,
          error: result.error || 'Purchase failed',
        }));
        return { success: false, error: result.error };
      }
    } catch (error: any) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: error.message || 'Purchase failed',
      }));
      return { success: false, error: error.message };
    }
  }, []);

  // Restore purchases
  const restore = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const result = await restorePurchases();
      
      if (result.customerInfo) {
        const isSubscribed = typeof result.customerInfo.entitlements.active[ENTITLEMENT_ID] !== 'undefined';
        const entitlement = result.customerInfo.entitlements.active[ENTITLEMENT_ID];
        
        setState(prev => ({
          ...prev,
          isLoading: false,
          isSubscribed,
          isTrialing: entitlement?.periodType === 'TRIAL',
          customerInfo: result.customerInfo!,
          expirationDate: entitlement?.expirationDate ? new Date(entitlement.expirationDate) : null,
        }));
        
        return { success: result.success };
      } else {
        setState(prev => ({
          ...prev,
          isLoading: false,
          error: result.error || 'No purchases to restore',
        }));
        return { success: false, error: result.error };
      }
    } catch (error: any) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: error.message || 'Restore failed',
      }));
      return { success: false, error: error.message };
    }
  }, []);

  // Initialize on mount
  useEffect(() => {
    initialize();
  }, [initialize]);

  return {
    ...state,
    initialize,
    refresh,
    purchase,
    restore,
  };
};
