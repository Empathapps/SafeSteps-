import Purchases, {
  LOG_LEVEL,
  CustomerInfo,
  PurchasesOffering,
  PurchasesPackage,
  PURCHASES_ERROR_CODE,
} from 'react-native-purchases';
import { Platform } from 'react-native';

// RevenueCat API Key for Android (Google Play)
const REVENUECAT_ANDROID_API_KEY = 'test_LsRAigzQOHUbETjUlQyzuOtJkls';

// Entitlement identifier - this should match what you set up in RevenueCat dashboard
export const ENTITLEMENT_ID = 'Safe Steps Access';

// Product identifiers
export const PRODUCT_IDS = {
  MONTHLY: 'monthly',
};

// Initialize RevenueCat SDK
export const initializeRevenueCat = async (): Promise<void> => {
  try {
    // Set log level for debugging
    Purchases.setLogLevel(LOG_LEVEL.DEBUG);

    // Configure for Android
    await Purchases.configure({ apiKey: REVENUECAT_ANDROID_API_KEY });

    console.log('RevenueCat initialized successfully');
  } catch (error) {
    console.error('Failed to initialize RevenueCat:', error);
    throw error;
  }
};

// Get current customer info
export const getCustomerInfo = async (): Promise<CustomerInfo | null> => {
  try {
    const customerInfo = await Purchases.getCustomerInfo();
    return customerInfo;
  } catch (error) {
    console.error('Failed to get customer info:', error);
    return null;
  }
};

// Check if user has active subscription (entitlement)
export const hasActiveSubscription = async (): Promise<boolean> => {
  try {
    const customerInfo = await Purchases.getCustomerInfo();
    // Check if user has the "Safe Steps Access" entitlement
    const isActive = typeof customerInfo.entitlements.active[ENTITLEMENT_ID] !== 'undefined';
    return isActive;
  } catch (error) {
    console.error('Failed to check subscription status:', error);
    return false;
  }
};

// Get subscription expiration date
export const getSubscriptionExpirationDate = async (): Promise<Date | null> => {
  try {
    const customerInfo = await Purchases.getCustomerInfo();
    const entitlement = customerInfo.entitlements.active[ENTITLEMENT_ID];
    if (entitlement && entitlement.expirationDate) {
      return new Date(entitlement.expirationDate);
    }
    return null;
  } catch (error) {
    console.error('Failed to get expiration date:', error);
    return null;
  }
};

// Check if user is in trial period
export const isInTrialPeriod = async (): Promise<boolean> => {
  try {
    const customerInfo = await Purchases.getCustomerInfo();
    const entitlement = customerInfo.entitlements.active[ENTITLEMENT_ID];
    if (entitlement) {
      return entitlement.periodType === 'TRIAL';
    }
    return false;
  } catch (error) {
    console.error('Failed to check trial status:', error);
    return false;
  }
};

// Get available offerings (products)
export const getOfferings = async (): Promise<PurchasesOffering | null> => {
  try {
    const offerings = await Purchases.getOfferings();
    if (offerings.current) {
      return offerings.current;
    }
    return null;
  } catch (error) {
    console.error('Failed to get offerings:', error);
    return null;
  }
};

// Purchase a package
export const purchasePackage = async (
  packageToPurchase: PurchasesPackage
): Promise<{ success: boolean; customerInfo?: CustomerInfo; error?: string }> => {
  try {
    const { customerInfo } = await Purchases.purchasePackage(packageToPurchase);
    
    // Check if purchase was successful by checking entitlements
    const isActive = typeof customerInfo.entitlements.active[ENTITLEMENT_ID] !== 'undefined';
    
    return {
      success: isActive,
      customerInfo,
    };
  } catch (error: any) {
    // Handle specific error codes
    if (error.code === PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR) {
      return { success: false, error: 'Purchase was cancelled' };
    }
    if (error.code === PURCHASES_ERROR_CODE.PAYMENT_PENDING_ERROR) {
      return { success: false, error: 'Payment is pending' };
    }
    if (error.code === PURCHASES_ERROR_CODE.PRODUCT_ALREADY_PURCHASED_ERROR) {
      return { success: false, error: 'Product already purchased' };
    }
    
    console.error('Purchase failed:', error);
    return { success: false, error: error.message || 'Purchase failed' };
  }
};

// Restore purchases
export const restorePurchases = async (): Promise<{ success: boolean; customerInfo?: CustomerInfo; error?: string }> => {
  try {
    const customerInfo = await Purchases.restorePurchases();
    const isActive = typeof customerInfo.entitlements.active[ENTITLEMENT_ID] !== 'undefined';
    
    return {
      success: isActive,
      customerInfo,
    };
  } catch (error: any) {
    console.error('Restore failed:', error);
    return { success: false, error: error.message || 'Restore failed' };
  }
};

// Login with user ID (for identifying users)
export const loginUser = async (userId: string): Promise<CustomerInfo | null> => {
  try {
    const { customerInfo } = await Purchases.logIn(userId);
    return customerInfo;
  } catch (error) {
    console.error('Failed to login user:', error);
    return null;
  }
};

// Logout user (switch to anonymous)
export const logoutUser = async (): Promise<CustomerInfo | null> => {
  try {
    const customerInfo = await Purchases.logOut();
    return customerInfo;
  } catch (error) {
    console.error('Failed to logout user:', error);
    return null;
  }
};

// Get subscription management URL (for Customer Center)
export const getManagementURL = async (): Promise<string | null> => {
  try {
    const customerInfo = await Purchases.getCustomerInfo();
    return customerInfo.managementURL;
  } catch (error) {
    console.error('Failed to get management URL:', error);
    return null;
  }
};

// Format price for display
export const formatPrice = (priceString: string, currencyCode: string): string => {
  return `${priceString}/${currencyCode === 'USD' ? 'mo' : 'month'}`;
};
