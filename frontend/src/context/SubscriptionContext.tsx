import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { CustomerInfo, PurchasesPackage } from 'react-native-purchases';
import {
  initializeRevenueCat,
  getCustomerInfo,
  hasActiveSubscription,
  getOfferings,
  purchasePackage,
  restorePurchases,
  isInTrialPeriod,
  getSubscriptionExpirationDate,
  getManagementURL,
  ENTITLEMENT_ID,
} from '../services/revenuecat';

interface SubscriptionContextType {
  isInitialized: boolean;
  isLoading: boolean;
  isSubscribed: boolean;
  isTrialing: boolean;
  customerInfo: CustomerInfo | null;
  expirationDate: Date | null;
  managementURL: string | null;
  error: string | null;
  purchase: (pkg: PurchasesPackage) => Promise<{ success: boolean; error?: string }>;
  restore: () => Promise<{ success: boolean; error?: string }>;
  refresh: () => Promise<void>;
}

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined);

export const SubscriptionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isTrialing, setIsTrialing] = useState(false);
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo | null>(null);
  const [expirationDate, setExpirationDate] = useState<Date | null>(null);
  const [managementURL, setManagementURL] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Initialize RevenueCat
  useEffect(() => {
    const init = async () => {
      try {
        setIsLoading(true);
        await initializeRevenueCat();
        
        const [info, subscribed, trialing, expDate, mgmtURL] = await Promise.all([
          getCustomerInfo(),
          hasActiveSubscription(),
          isInTrialPeriod(),
          getSubscriptionExpirationDate(),
          getManagementURL(),
        ]);

        setCustomerInfo(info);
        setIsSubscribed(subscribed);
        setIsTrialing(trialing);
        setExpirationDate(expDate);
        setManagementURL(mgmtURL);
        setIsInitialized(true);
      } catch (err: any) {
        console.error('Failed to initialize RevenueCat:', err);
        setError(err.message || 'Initialization failed');
        setIsInitialized(true); // Still set to true so app doesn't hang
      } finally {
        setIsLoading(false);
      }
    };

    init();
  }, []);

  // Refresh subscription status
  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const [info, subscribed, trialing, expDate, mgmtURL] = await Promise.all([
        getCustomerInfo(),
        hasActiveSubscription(),
        isInTrialPeriod(),
        getSubscriptionExpirationDate(),
        getManagementURL(),
      ]);

      setCustomerInfo(info);
      setIsSubscribed(subscribed);
      setIsTrialing(trialing);
      setExpirationDate(expDate);
      setManagementURL(mgmtURL);
    } catch (err: any) {
      setError(err.message || 'Refresh failed');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Purchase a package
  const purchase = useCallback(async (pkg: PurchasesPackage) => {
    try {
      setIsLoading(true);
      setError(null);

      const result = await purchasePackage(pkg);

      if (result.success && result.customerInfo) {
        setCustomerInfo(result.customerInfo);
        const entitlement = result.customerInfo.entitlements.active[ENTITLEMENT_ID];
        setIsSubscribed(true);
        setIsTrialing(entitlement?.periodType === 'TRIAL');
        setExpirationDate(entitlement?.expirationDate ? new Date(entitlement.expirationDate) : null);
        return { success: true };
      }

      return { success: false, error: result.error };
    } catch (err: any) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Restore purchases
  const restore = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const result = await restorePurchases();

      if (result.customerInfo) {
        setCustomerInfo(result.customerInfo);
        const entitlement = result.customerInfo.entitlements.active[ENTITLEMENT_ID];
        const hasAccess = typeof entitlement !== 'undefined';
        setIsSubscribed(hasAccess);
        setIsTrialing(entitlement?.periodType === 'TRIAL');
        setExpirationDate(entitlement?.expirationDate ? new Date(entitlement.expirationDate) : null);
        return { success: hasAccess };
      }

      return { success: false, error: result.error };
    } catch (err: any) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  }, []);

  return (
    <SubscriptionContext.Provider
      value={{
        isInitialized,
        isLoading,
        isSubscribed,
        isTrialing,
        customerInfo,
        expirationDate,
        managementURL,
        error,
        purchase,
        restore,
        refresh,
      }}
    >
      {children}
    </SubscriptionContext.Provider>
  );
};

export const useSubscriptionContext = () => {
  const context = useContext(SubscriptionContext);
  if (!context) {
    throw new Error('useSubscriptionContext must be used within a SubscriptionProvider');
  }
  return context;
};
