import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Colors } from '../src/constants/colors';
import { useAppStore, Child, Caregiver } from '../src/store/appStore';

const TOTAL_STEPS = 5;

export default function FamilyPlanScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { familyPlan, updateFamilyPlan } = useAppStore();
  
  const [currentStep, setCurrentStep] = useState(1);
  const [showFullPlan, setShowFullPlan] = useState(false);
  const [saved, setSaved] = useState(false);
  
  const [primaryCaregiver, setPrimaryCaregiver] = useState<Caregiver>(familyPlan.primaryCaregiver);
  const [backupCaregiver, setBackupCaregiver] = useState<Caregiver>(familyPlan.backupCaregiver);
  const [children, setChildren] = useState<Child[]>(familyPlan.children);
  const [schoolInfo, setSchoolInfo] = useState(familyPlan.schoolInfo);
  const [medicalNotes, setMedicalNotes] = useState(familyPlan.medicalNotes);
  const [emergencyInstructions, setEmergencyInstructions] = useState(familyPlan.emergencyInstructions);

  const [newChild, setNewChild] = useState({ name: '', birthdate: '' });

  const handleSave = () => {
    updateFamilyPlan({
      primaryCaregiver,
      backupCaregiver,
      children,
      schoolInfo,
      medicalNotes,
      emergencyInstructions,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleAddChild = () => {
    if (!newChild.name.trim()) {
      Alert.alert('Error', t('familyPlan.childName') + ' is required');
      return;
    }
    const child: Child = {
      id: Date.now().toString(),
      name: newChild.name,
      birthdate: newChild.birthdate,
    };
    setChildren([...children, child]);
    setNewChild({ name: '', birthdate: '' });
  };

  const handleRemoveChild = (id: string) => {
    setChildren(children.filter((c) => c.id !== id));
  };

  const handleExportPDF = async () => {
    handleSave();
    
    const html = `
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; padding: 40px; }
            h1 { color: #1E3A5F; border-bottom: 2px solid #1E3A5F; padding-bottom: 10px; }
            h2 { color: #4A90A4; margin-top: 30px; }
            .section { margin-bottom: 20px; }
            .label { font-weight: bold; color: #6C757D; }
            .value { margin-left: 10px; }
            .child { background: #f8f9fa; padding: 10px; margin: 5px 0; border-radius: 5px; }
          </style>
        </head>
        <body>
          <h1>${t('familyPlan.title')}</h1>
          <p><em>${t('familyPlan.subtitle')}</em></p>
          
          <h2>${t('familyPlan.primaryCaregiver')}</h2>
          <div class="section">
            <p><span class="label">${t('familyPlan.caregiverName')}:</span><span class="value">${primaryCaregiver.name || 'N/A'}</span></p>
            <p><span class="label">${t('familyPlan.caregiverPhone')}:</span><span class="value">${primaryCaregiver.phone || 'N/A'}</span></p>
            <p><span class="label">${t('familyPlan.caregiverAddress')}:</span><span class="value">${primaryCaregiver.address || 'N/A'}</span></p>
            <p><span class="label">${t('familyPlan.caregiverRelation')}:</span><span class="value">${primaryCaregiver.relation || 'N/A'}</span></p>
          </div>
          
          <h2>${t('familyPlan.backupCaregiver')}</h2>
          <div class="section">
            <p><span class="label">${t('familyPlan.caregiverName')}:</span><span class="value">${backupCaregiver.name || 'N/A'}</span></p>
            <p><span class="label">${t('familyPlan.caregiverPhone')}:</span><span class="value">${backupCaregiver.phone || 'N/A'}</span></p>
            <p><span class="label">${t('familyPlan.caregiverAddress')}:</span><span class="value">${backupCaregiver.address || 'N/A'}</span></p>
            <p><span class="label">${t('familyPlan.caregiverRelation')}:</span><span class="value">${backupCaregiver.relation || 'N/A'}</span></p>
          </div>
          
          <h2>${t('familyPlan.childrenInfo')}</h2>
          <div class="section">
            ${children.map(c => `<div class="child"><strong>${c.name}</strong> - ${c.birthdate || 'N/A'}</div>`).join('')}
          </div>
          
          <h2>${t('familyPlan.schoolInfo')}</h2>
          <div class="section">
            <p><span class="label">${t('familyPlan.schoolName')}:</span><span class="value">${schoolInfo.name || 'N/A'}</span></p>
            <p><span class="label">${t('familyPlan.schoolAddress')}:</span><span class="value">${schoolInfo.address || 'N/A'}</span></p>
            <p><span class="label">${t('familyPlan.pickupAuth')}:</span><span class="value">${schoolInfo.pickupAuth || 'N/A'}</span></p>
          </div>
          
          <h2>${t('familyPlan.medicalNeeds')}</h2>
          <div class="section"><p>${medicalNotes || 'N/A'}</p></div>
          
          <h2>${t('familyPlan.emergencyInstructions')}</h2>
          <div class="section"><p>${emergencyInstructions || 'N/A'}</p></div>
        </body>
      </html>
    `;

    try {
      const { uri } = await Print.printToFileAsync({ html });
      await Sharing.shareAsync(uri);
    } catch (error) {
      console.error('Error exporting PDF:', error);
    }
  };

  const renderCaregiverForm = (title: string, desc: string, caregiver: Caregiver, setCaregiver: (c: Caregiver) => void) => (
    <View style={styles.formSection}>
      <Text style={styles.formTitle}>{title}</Text>
      <Text style={styles.formDesc}>{desc}</Text>
      
      <TextInput
        style={styles.input}
        placeholder={t('familyPlan.caregiverName')}
        placeholderTextColor={Colors.textLight}
        value={caregiver.name}
        onChangeText={(text) => setCaregiver({ ...caregiver, name: text })}
      />
      <TextInput
        style={styles.input}
        placeholder={t('familyPlan.caregiverPhone')}
        placeholderTextColor={Colors.textLight}
        keyboardType="phone-pad"
        value={caregiver.phone}
        onChangeText={(text) => setCaregiver({ ...caregiver, phone: text })}
      />
      <TextInput
        style={styles.input}
        placeholder={t('familyPlan.caregiverAddress')}
        placeholderTextColor={Colors.textLight}
        value={caregiver.address}
        onChangeText={(text) => setCaregiver({ ...caregiver, address: text })}
      />
      <TextInput
        style={styles.input}
        placeholder={t('familyPlan.caregiverRelation')}
        placeholderTextColor={Colors.textLight}
        value={caregiver.relation}
        onChangeText={(text) => setCaregiver({ ...caregiver, relation: text })}
      />
    </View>
  );

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return renderCaregiverForm(
          t('familyPlan.primaryCaregiver'),
          t('familyPlan.primaryCaregiverDesc'),
          primaryCaregiver,
          setPrimaryCaregiver
        );
      case 2:
        return renderCaregiverForm(
          t('familyPlan.backupCaregiver'),
          t('familyPlan.backupCaregiverDesc'),
          backupCaregiver,
          setBackupCaregiver
        );
      case 3:
        return (
          <View style={styles.formSection}>
            <Text style={styles.formTitle}>{t('familyPlan.childrenInfo')}</Text>
            
            {children.length === 0 ? (
              <Text style={styles.emptyText}>{t('familyPlan.noChildren')}</Text>
            ) : (
              children.map((child) => (
                <View key={child.id} style={styles.childCard}>
                  <View style={styles.childInfo}>
                    <Text style={styles.childName}>{child.name}</Text>
                    <Text style={styles.childBirthdate}>{child.birthdate}</Text>
                  </View>
                  <TouchableOpacity onPress={() => handleRemoveChild(child.id)}>
                    <Ionicons name="close-circle" size={24} color={Colors.danger} />
                  </TouchableOpacity>
                </View>
              ))
            )}
            
            <View style={styles.addChildForm}>
              <TextInput
                style={styles.input}
                placeholder={t('familyPlan.childName')}
                placeholderTextColor={Colors.textLight}
                value={newChild.name}
                onChangeText={(text) => setNewChild({ ...newChild, name: text })}
              />
              <TextInput
                style={styles.input}
                placeholder={t('familyPlan.birthdate') + ' (MM/DD/YYYY)'}
                placeholderTextColor={Colors.textLight}
                value={newChild.birthdate}
                onChangeText={(text) => setNewChild({ ...newChild, birthdate: text })}
              />
              <TouchableOpacity style={styles.addChildButton} onPress={handleAddChild}>
                <Ionicons name="add" size={20} color={Colors.white} />
                <Text style={styles.addChildButtonText}>{t('familyPlan.addChild')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        );
      case 4:
        return (
          <View style={styles.formSection}>
            <Text style={styles.formTitle}>{t('familyPlan.schoolInfo')}</Text>
            
            <TextInput
              style={styles.input}
              placeholder={t('familyPlan.schoolName')}
              placeholderTextColor={Colors.textLight}
              value={schoolInfo.name}
              onChangeText={(text) => setSchoolInfo({ ...schoolInfo, name: text })}
            />
            <TextInput
              style={styles.input}
              placeholder={t('familyPlan.schoolAddress')}
              placeholderTextColor={Colors.textLight}
              value={schoolInfo.address}
              onChangeText={(text) => setSchoolInfo({ ...schoolInfo, address: text })}
            />
            <TextInput
              style={[styles.input, styles.multilineInput]}
              placeholder={t('familyPlan.pickupAuth')}
              placeholderTextColor={Colors.textLight}
              multiline
              numberOfLines={3}
              value={schoolInfo.pickupAuth}
              onChangeText={(text) => setSchoolInfo({ ...schoolInfo, pickupAuth: text })}
            />
          </View>
        );
      case 5:
        return (
          <View style={styles.formSection}>
            <Text style={styles.formTitle}>{t('familyPlan.medicalNeeds')}</Text>
            <TextInput
              style={[styles.input, styles.multilineInput]}
              placeholder={t('familyPlan.medicalNeeds')}
              placeholderTextColor={Colors.textLight}
              multiline
              numberOfLines={4}
              value={medicalNotes}
              onChangeText={setMedicalNotes}
            />
            
            <Text style={[styles.formTitle, { marginTop: 20 }]}>{t('familyPlan.emergencyInstructions')}</Text>
            <TextInput
              style={[styles.input, styles.multilineInput]}
              placeholder={t('familyPlan.emergencyInstructions')}
              placeholderTextColor={Colors.textLight}
              multiline
              numberOfLines={4}
              value={emergencyInstructions}
              onChangeText={setEmergencyInstructions}
            />
          </View>
        );
      default:
        return null;
    }
  };

  if (showFullPlan) {
    return (
      <SafeAreaView style={styles.showPlanContainer}>
        <TouchableOpacity
          style={styles.exitShowPlan}
          onPress={() => setShowFullPlan(false)}
        >
          <Ionicons name="close" size={32} color={Colors.white} />
        </TouchableOpacity>
        
        <ScrollView style={styles.showPlanScroll}>
          <Text style={styles.showPlanTitle}>{t('familyPlan.title')}</Text>
          
          <View style={styles.showPlanCard}>
            <Text style={styles.showPlanCardTitle}>{t('familyPlan.primaryCaregiver')}</Text>
            <Text style={styles.showPlanValue}>{primaryCaregiver.name || 'N/A'}</Text>
            <Text style={styles.showPlanDetail}>{primaryCaregiver.phone}</Text>
            <Text style={styles.showPlanDetail}>{primaryCaregiver.address}</Text>
          </View>
          
          <View style={styles.showPlanCard}>
            <Text style={styles.showPlanCardTitle}>{t('familyPlan.backupCaregiver')}</Text>
            <Text style={styles.showPlanValue}>{backupCaregiver.name || 'N/A'}</Text>
            <Text style={styles.showPlanDetail}>{backupCaregiver.phone}</Text>
            <Text style={styles.showPlanDetail}>{backupCaregiver.address}</Text>
          </View>
          
          <View style={styles.showPlanCard}>
            <Text style={styles.showPlanCardTitle}>{t('familyPlan.childrenInfo')}</Text>
            {children.map((c) => (
              <View key={c.id} style={styles.showPlanChild}>
                <Text style={styles.showPlanValue}>{c.name}</Text>
                <Text style={styles.showPlanDetail}>{c.birthdate}</Text>
              </View>
            ))}
          </View>
          
          <View style={styles.showPlanCard}>
            <Text style={styles.showPlanCardTitle}>{t('familyPlan.schoolInfo')}</Text>
            <Text style={styles.showPlanValue}>{schoolInfo.name || 'N/A'}</Text>
            <Text style={styles.showPlanDetail}>{schoolInfo.address}</Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={Colors.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t('familyPlan.title')}</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.progress}>
          <Text style={styles.progressText}>
            {t('familyPlan.step')} {currentStep} {t('familyPlan.of')} {TOTAL_STEPS}
          </Text>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${(currentStep / TOTAL_STEPS) * 100}%` }]} />
          </View>
        </View>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <Text style={styles.subtitle}>{t('familyPlan.subtitle')}</Text>
          {renderStep()}
        </ScrollView>

        <View style={styles.footer}>
          <View style={styles.navigationButtons}>
            {currentStep > 1 && (
              <TouchableOpacity
                style={styles.navButton}
                onPress={() => setCurrentStep(currentStep - 1)}
              >
                <Ionicons name="arrow-back" size={20} color={Colors.primary} />
                <Text style={styles.navButtonText}>{t('familyPlan.previous')}</Text>
              </TouchableOpacity>
            )}
            {currentStep < TOTAL_STEPS ? (
              <TouchableOpacity
                style={[styles.navButton, styles.navButtonPrimary]}
                onPress={() => setCurrentStep(currentStep + 1)}
              >
                <Text style={styles.navButtonTextPrimary}>{t('familyPlan.next')}</Text>
                <Ionicons name="arrow-forward" size={20} color={Colors.white} />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[styles.navButton, styles.navButtonPrimary, saved && styles.navButtonSuccess]}
                onPress={handleSave}
              >
                <Text style={styles.navButtonTextPrimary}>
                  {saved ? t('familyPlan.saved') : t('familyPlan.save')}
                </Text>
                {saved && <Ionicons name="checkmark" size={20} color={Colors.white} />}
              </TouchableOpacity>
            )}
          </View>
          
          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.actionButton} onPress={() => setShowFullPlan(true)}>
              <Ionicons name="phone-portrait" size={20} color={Colors.secondary} />
              <Text style={styles.actionButtonText}>{t('familyPlan.showScreen')}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton} onPress={handleExportPDF}>
              <Ionicons name="document" size={20} color={Colors.secondary} />
              <Text style={styles.actionButtonText}>{t('familyPlan.export')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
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
  progress: {
    padding: 20,
    backgroundColor: Colors.surface,
  },
  progressText: {
    fontSize: 14,
    color: Colors.textLight,
    marginBottom: 8,
  },
  progressBar: {
    height: 6,
    backgroundColor: Colors.border,
    borderRadius: 3,
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: 3,
  },
  scrollView: {
    flex: 1,
    padding: 20,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textLight,
    marginBottom: 20,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  formSection: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 8,
  },
  formDesc: {
    fontSize: 14,
    color: Colors.textLight,
    marginBottom: 20,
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
  multilineInput: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  emptyText: {
    color: Colors.textLight,
    textAlign: 'center',
    marginVertical: 20,
  },
  childCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  childInfo: {
    flex: 1,
  },
  childName: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  childBirthdate: {
    fontSize: 14,
    color: Colors.textLight,
    marginTop: 4,
  },
  addChildForm: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  addChildButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.secondary,
    padding: 14,
    borderRadius: 12,
  },
  addChildButtonText: {
    color: Colors.white,
    fontWeight: '600',
    marginLeft: 8,
  },
  footer: {
    padding: 20,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  navigationButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  navButtonPrimary: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
    marginLeft: 'auto',
  },
  navButtonSuccess: {
    backgroundColor: Colors.safeGreen,
    borderColor: Colors.safeGreen,
  },
  navButtonText: {
    color: Colors.primary,
    fontWeight: '600',
    marginLeft: 8,
  },
  navButtonTextPrimary: {
    color: Colors.white,
    fontWeight: '600',
    marginRight: 8,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  actionButtonText: {
    color: Colors.secondary,
    fontWeight: '500',
    marginLeft: 8,
  },
  // Show Plan Mode
  showPlanContainer: {
    flex: 1,
    backgroundColor: Colors.secondary,
  },
  exitShowPlan: {
    position: 'absolute',
    top: 60,
    right: 20,
    zIndex: 10,
    padding: 8,
  },
  showPlanScroll: {
    flex: 1,
    padding: 20,
    paddingTop: 60,
  },
  showPlanTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.white,
    textAlign: 'center',
    marginBottom: 30,
  },
  showPlanCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  showPlanCardTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textLight,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  showPlanValue: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
  },
  showPlanDetail: {
    fontSize: 16,
    color: Colors.textLight,
    marginTop: 4,
  },
  showPlanChild: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
});
