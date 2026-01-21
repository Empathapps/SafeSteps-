import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface TrustedContact {
  id: string;
  name: string;
  phone: string;
  email: string;
  preferredMethod: 'sms' | 'email';
}

export interface Child {
  id: string;
  name: string;
  birthdate: string;
}

export interface Caregiver {
  name: string;
  phone: string;
  address: string;
  relation: string;
}

export interface FamilyPlan {
  primaryCaregiver: Caregiver;
  backupCaregiver: Caregiver;
  children: Child[];
  schoolInfo: {
    name: string;
    address: string;
    pickupAuth: string;
  };
  medicalNotes: string;
  emergencyInstructions: string;
}

export interface VaultData {
  emergencyContacts: string;
  attorneyInfo: string;
  aNumber: string;
  familyNotes: string;
}

interface AppState {
  language: string;
  onboardingComplete: boolean;
  trustedContacts: TrustedContact[];
  alertMessage: string;
  familyPlan: FamilyPlan;
  vaultData: VaultData;
  
  // Actions
  setLanguage: (lang: string) => void;
  setOnboardingComplete: (complete: boolean) => void;
  addTrustedContact: (contact: TrustedContact) => void;
  updateTrustedContact: (id: string, contact: Partial<TrustedContact>) => void;
  removeTrustedContact: (id: string) => void;
  setAlertMessage: (message: string) => void;
  updateFamilyPlan: (plan: Partial<FamilyPlan>) => void;
  updateVaultData: (data: Partial<VaultData>) => void;
  loadFromStorage: () => Promise<void>;
  saveToStorage: () => Promise<void>;
}

const defaultFamilyPlan: FamilyPlan = {
  primaryCaregiver: { name: '', phone: '', address: '', relation: '' },
  backupCaregiver: { name: '', phone: '', address: '', relation: '' },
  children: [],
  schoolInfo: { name: '', address: '', pickupAuth: '' },
  medicalNotes: '',
  emergencyInstructions: '',
};

const defaultVaultData: VaultData = {
  emergencyContacts: '',
  attorneyInfo: '',
  aNumber: '',
  familyNotes: '',
};

export const useAppStore = create<AppState>((set, get) => ({
  language: 'en',
  onboardingComplete: false,
  trustedContacts: [],
  alertMessage: '',
  familyPlan: defaultFamilyPlan,
  vaultData: defaultVaultData,

  setLanguage: (lang) => {
    set({ language: lang });
    get().saveToStorage();
  },

  setOnboardingComplete: (complete) => {
    set({ onboardingComplete: complete });
    get().saveToStorage();
  },

  addTrustedContact: (contact) => {
    set((state) => ({
      trustedContacts: [...state.trustedContacts, contact],
    }));
    get().saveToStorage();
  },

  updateTrustedContact: (id, contactUpdate) => {
    set((state) => ({
      trustedContacts: state.trustedContacts.map((c) =>
        c.id === id ? { ...c, ...contactUpdate } : c
      ),
    }));
    get().saveToStorage();
  },

  removeTrustedContact: (id) => {
    set((state) => ({
      trustedContacts: state.trustedContacts.filter((c) => c.id !== id),
    }));
    get().saveToStorage();
  },

  setAlertMessage: (message) => {
    set({ alertMessage: message });
    get().saveToStorage();
  },

  updateFamilyPlan: (plan) => {
    set((state) => ({
      familyPlan: { ...state.familyPlan, ...plan },
    }));
    get().saveToStorage();
  },

  updateVaultData: (data) => {
    set((state) => ({
      vaultData: { ...state.vaultData, ...data },
    }));
    get().saveToStorage();
  },

  loadFromStorage: async () => {
    try {
      const data = await AsyncStorage.getItem('safesteps_data');
      if (data) {
        const parsed = JSON.parse(data);
        set({
          language: parsed.language || 'en',
          onboardingComplete: parsed.onboardingComplete || false,
          trustedContacts: parsed.trustedContacts || [],
          alertMessage: parsed.alertMessage || '',
          familyPlan: parsed.familyPlan || defaultFamilyPlan,
          vaultData: parsed.vaultData || defaultVaultData,
        });
      }
    } catch (error) {
      console.error('Error loading from storage:', error);
    }
  },

  saveToStorage: async () => {
    try {
      const state = get();
      const data = {
        language: state.language,
        onboardingComplete: state.onboardingComplete,
        trustedContacts: state.trustedContacts,
        alertMessage: state.alertMessage,
        familyPlan: state.familyPlan,
        vaultData: state.vaultData,
      };
      await AsyncStorage.setItem('safesteps_data', JSON.stringify(data));
    } catch (error) {
      console.error('Error saving to storage:', error);
    }
  },
}));
