import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Linking,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { FlashList } from '@shopify/flash-list';
import Constants from 'expo-constants';
import { Colors } from '../src/constants/colors';

interface LegalResource {
  id: string;
  name: string;
  location: string;
  services: string[];
  languages: string[];
  phone: string;
  website: string;
  is_free: boolean;
}

const SERVICE_FILTERS = ['Detention', 'Asylum', 'Family Petitions', 'DACA', 'Appeals'];

// Get backend URL from environment or use default
const getBackendUrl = () => {
  const envUrl = Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL || 
                 process.env.EXPO_PUBLIC_BACKEND_URL;
  if (envUrl) return envUrl;
  return '';
};

export default function LegalResourcesScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [resources, setResources] = useState<LegalResource[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  const fetchResources = useCallback(async () => {
    setLoading(true);
    try {
      const backendUrl = getBackendUrl();
      let url = `${backendUrl}/api/resources?limit=50`;
      
      if (searchQuery) {
        url += `&search=${encodeURIComponent(searchQuery)}`;
      }
      
      if (selectedServices.length > 0) {
        url += `&services=${selectedServices.join(',')}`;
      }
      
      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        setResources(data);
      }
    } catch (error) {
      console.error('Error fetching resources:', error);
      // Fall back to sample data if API fails
      setResources([
        {
          id: '1',
          name: 'Immigration Legal Services',
          location: 'Los Angeles, CA',
          services: ['Detention', 'Asylum', 'DACA'],
          languages: ['English', 'Spanish'],
          phone: '(555) 123-4567',
          website: 'https://example.org',
          is_free: true,
        },
        {
          id: '2',
          name: 'Community Legal Aid',
          location: 'San Francisco, CA',
          services: ['Family Petitions', 'Asylum', 'Appeals'],
          languages: ['English', 'Spanish', 'Chinese'],
          phone: '(555) 987-6543',
          website: 'https://example.org',
          is_free: true,
        },
        {
          id: '3',
          name: 'Texas Immigration Help',
          location: 'Houston, TX',
          services: ['DACA', 'Family Petitions', 'Asylum'],
          languages: ['English', 'Spanish'],
          phone: '(555) 321-0987',
          website: 'https://example.org',
          is_free: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, selectedServices]);

  useEffect(() => {
    fetchResources();
  }, [fetchResources]);

  const toggleService = (service: string) => {
    if (selectedServices.includes(service)) {
      setSelectedServices(selectedServices.filter((s) => s !== service));
    } else {
      setSelectedServices([...selectedServices, service]);
    }
  };

  const handleCall = (phone: string) => {
    Linking.openURL(`tel:${phone}`);
  };

  const handleWebsite = (url: string) => {
    Linking.openURL(url);
  };

  const handleDirections = (location: string) => {
    const encoded = encodeURIComponent(location);
    Linking.openURL(`https://maps.google.com/?q=${encoded}`);
  };

  const getServiceTranslation = (service: string) => {
    const map: { [key: string]: string } = {
      'Detention': t('legal.detention'),
      'Asylum': t('legal.asylum'),
      'Family Petitions': t('legal.familyPetitions'),
      'DACA': t('legal.daca'),
      'Appeals': t('legal.appeals'),
    };
    return map[service] || service;
  };

  const renderResource = ({ item }: { item: LegalResource }) => (
    <View style={styles.resourceCard}>
      <View style={styles.resourceHeader}>
        <Text style={styles.resourceName}>{item.name}</Text>
        {item.is_free && (
          <View style={styles.freeBadge}>
            <Text style={styles.freeBadgeText}>{t('legal.free')}</Text>
          </View>
        )}
      </View>
      
      <View style={styles.resourceLocation}>
        <Ionicons name="location" size={16} color={Colors.textLight} />
        <Text style={styles.locationText}>{item.location}</Text>
      </View>
      
      <View style={styles.servicesTags}>
        {item.services.map((service) => (
          <View key={service} style={styles.serviceTag}>
            <Text style={styles.serviceTagText}>{getServiceTranslation(service)}</Text>
          </View>
        ))}
      </View>
      
      <View style={styles.languageRow}>
        <Ionicons name="language" size={16} color={Colors.textLight} />
        <Text style={styles.languageText}>{item.languages.join(', ')}</Text>
      </View>
      
      <View style={styles.actionRow}>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: Colors.safeGreen + '20' }]}
          onPress={() => handleCall(item.phone)}
        >
          <Ionicons name="call" size={18} color={Colors.safeGreen} />
          <Text style={[styles.actionButtonText, { color: Colors.safeGreen }]}>
            {t('legal.call')}
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: Colors.secondary + '20' }]}
          onPress={() => handleWebsite(item.website)}
        >
          <Ionicons name="globe" size={18} color={Colors.secondary} />
          <Text style={[styles.actionButtonText, { color: Colors.secondary }]}>
            {t('legal.website')}
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: Colors.accent + '20' }]}
          onPress={() => handleDirections(item.location)}
        >
          <Ionicons name="navigate" size={18} color={Colors.accent} />
          <Text style={[styles.actionButtonText, { color: Colors.accent }]}>
            {t('legal.directions')}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={Colors.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('legal.title')}</Text>
        <TouchableOpacity
          style={styles.filterButton}
          onPress={() => setShowFilters(!showFilters)}
        >
          <Ionicons
            name={showFilters ? 'filter' : 'filter-outline'}
            size={24}
            color={selectedServices.length > 0 ? Colors.primary : Colors.textLight}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={Colors.textLight} />
        <TextInput
          style={styles.searchInput}
          placeholder={t('legal.search')}
          placeholderTextColor={Colors.textLight}
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSubmitEditing={fetchResources}
          returnKeyType="search"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color={Colors.textLight} />
          </TouchableOpacity>
        )}
      </View>

      {showFilters && (
        <View style={styles.filtersContainer}>
          <Text style={styles.filterTitle}>{t('legal.services')}</Text>
          <View style={styles.filterTags}>
            {SERVICE_FILTERS.map((service) => (
              <TouchableOpacity
                key={service}
                style={[
                  styles.filterTag,
                  selectedServices.includes(service) && styles.filterTagActive,
                ]}
                onPress={() => toggleService(service)}
              >
                <Text
                  style={[
                    styles.filterTagText,
                    selectedServices.includes(service) && styles.filterTagTextActive,
                  ]}
                >
                  {getServiceTranslation(service)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : resources.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="search" size={64} color={Colors.textLight} />
          <Text style={styles.emptyText}>{t('legal.noResults')}</Text>
        </View>
      ) : (
        <FlashList
          data={resources}
          renderItem={renderResource}
          estimatedItemSize={250}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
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
  filterButton: {
    padding: 8,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    margin: 16,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    color: Colors.text,
  },
  filtersContainer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  filterTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 10,
  },
  filterTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  filterTag: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterTagActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterTagText: {
    fontSize: 14,
    color: Colors.text,
  },
  filterTagTextActive: {
    color: Colors.white,
  },
  listContent: {
    padding: 16,
  },
  resourceCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  resourceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  resourceName: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginRight: 8,
  },
  freeBadge: {
    backgroundColor: Colors.safeGreenLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  freeBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.safeGreen,
  },
  resourceLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  locationText: {
    marginLeft: 6,
    fontSize: 14,
    color: Colors.textLight,
  },
  servicesTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  serviceTag: {
    backgroundColor: Colors.primary + '15',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 6,
    marginBottom: 6,
  },
  serviceTagText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '500',
  },
  languageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  languageText: {
    marginLeft: 6,
    fontSize: 14,
    color: Colors.textLight,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    marginHorizontal: 4,
  },
  actionButtonText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    color: Colors.textLight,
    textAlign: 'center',
  },
});
