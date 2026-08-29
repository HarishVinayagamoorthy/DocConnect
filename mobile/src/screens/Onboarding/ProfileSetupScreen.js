import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import Button from '../../components/Button';
import Avatar from '../../components/Avatar';
import Icon from '../../components/Icon';
import { useAuth } from '../../context/AuthContext';
import { uploadApi } from '../../api';

export default function ProfileSetupScreen({ navigation }) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [occupation, setOccupation] = useState('');
  const [avatarUri, setAvatarUri] = useState('');
  const [avatarBase64, setAvatarBase64] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [stepStatus, setStepStatus] = useState('');
  const [errorStatus, setErrorStatus] = useState('');

  const { completeProfile } = useAuth();

  const handlePickImage = async () => {
    try {
      setStepStatus('Requesting photo permissions...');
      setErrorStatus('');

      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        setStepStatus('Permission Denied');
        Alert.alert('Permission Denied', 'Permission to access gallery is required to select a profile photo.');
        return;
      }

      setStepStatus('Opening photo gallery...');
      const pickerResult = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
        base64: true,
      });

      if (pickerResult.canceled) {
        setStepStatus('Image selection cancelled');
        return;
      }

      if (pickerResult.assets && pickerResult.assets.length > 0) {
        const asset = pickerResult.assets[0];
        setAvatarUri(asset.uri);
        if (asset.base64) {
          setAvatarBase64(`data:image/jpeg;base64,${asset.base64}`);
        }
        setStepStatus('Image selected. Ready to upload.');
      }
    } catch (e) {
      console.error('Image picker error', e);
      setErrorStatus(`Picker Error: ${e.message}`);
      Alert.alert('Image Picker Error', e.message || 'Failed to open image picker');
    }
  };

  const handleContinue = async () => {
    if (!firstName.trim() || !lastName.trim()) {
      Alert.alert('Required Fields', 'Please enter your first and last name.');
      return;
    }
    if (!occupation.trim()) {
      Alert.alert('Specialty Required', 'Please enter your medical specialty or role.');
      return;
    }

    try {
      setSubmitting(true);
      setErrorStatus('');
      let finalImageUrl = avatarUri;

      // Step 1: Upload image to Cloudinary via base64 data
      if (avatarBase64 || avatarUri) {
        setStepStatus('1/2 Uploading avatar image to server...');
        try {
          const payload = avatarBase64 || avatarUri;
          const uploadRes = await uploadApi.uploadImage(payload);
          if (uploadRes.success && uploadRes.data?.url) {
            finalImageUrl = uploadRes.data.url;
            setStepStatus('1/2 Image uploaded successfully!');
          }
        } catch (uploadErr) {
          console.warn('Image upload failed, proceeding with local URI:', uploadErr);
          setStepStatus('Image upload skipped (using default avatar).');
        }
      }

      // Step 2: Create profile in MongoDB
      setStepStatus('2/2 Saving verified doctor profile...');
      const fullName = `Dr. ${firstName.trim()} ${lastName.trim()}`.replace(/^Dr\.\s*Dr\./, 'Dr.');
      
      const res = await completeProfile({
        fullName,
        occupation: occupation.trim(),
        profileImageUrl: finalImageUrl || '',
      });

      setStepStatus('Profile created! Entering DocConnect...');
    } catch (error) {
      console.error('Profile creation error:', error);
      const isNetwork = error.message?.includes('Network Error') || error.code === 'ECONNABORTED';
      const msg = isNetwork
        ? 'Network Error: Cannot connect to http://192.168.0.102:5000. Verify backend is running and phone is connected to the same Wi-Fi.'
        : (error.response?.data?.message || error.message || 'Failed to complete profile setup');
      
      setErrorStatus(msg);
      Alert.alert('Profile Setup Failed', msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <Text style={[typography.h1, styles.title]}>Profile Setup</Text>
          <Text style={[typography.b2, styles.subtitle]}>
            Set up your verified doctor profile so colleagues and patients can recognize you.
          </Text>

          {/* Live Step Status Banner */}
          {stepStatus ? (
            <View style={styles.statusBanner}>
              <Text style={styles.statusBannerText}>{stepStatus}</Text>
            </View>
          ) : null}

          {/* Error Banner */}
          {errorStatus ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorBannerText}>{errorStatus}</Text>
            </View>
          ) : null}

          {/* 100px Circular Avatar Picker with Camera Overlay */}
          <View style={styles.avatarPickerContainer}>
            <TouchableOpacity
              style={styles.avatarTouchable}
              onPress={handlePickImage}
              activeOpacity={0.8}
              disabled={uploadingImage || submitting}
            >
              <Avatar
                uri={avatarUri}
                name={`${firstName} ${lastName}`.trim() || 'Doctor'}
                size={100}
                border
                borderColor={colors.primaryLight}
                borderWidth={4}
              />
              <View style={styles.cameraIconBadge}>
                {uploadingImage ? (
                  <ActivityIndicator size="small" color={colors.white} />
                ) : (
                  <Icon name="camera" size={18} color={colors.white} />
                )}
              </View>
            </TouchableOpacity>
            <Text style={styles.avatarHint}>Tap to upload profile photo</Text>
          </View>

          {/* Input Fields */}
          <View style={styles.form}>
            <View style={styles.nameRow}>
              <View style={styles.nameField}>
                <Text style={styles.fieldLabel}>First Name</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="e.g. Priya"
                  placeholderTextColor={colors.textSecondary}
                  value={firstName}
                  onChangeText={setFirstName}
                />
              </View>

              <View style={styles.nameField}>
                <Text style={styles.fieldLabel}>Last Name</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="e.g. Patel"
                  placeholderTextColor={colors.textSecondary}
                  value={lastName}
                  onChangeText={setLastName}
                />
              </View>
            </View>

            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>Medical Specialty / Role</Text>
              <TextInput
                style={styles.textInput}
                placeholder="e.g. Cardiology Specialist, General Surgeon"
                placeholderTextColor={colors.textSecondary}
                value={occupation}
                onChangeText={setOccupation}
              />
            </View>
          </View>
        </ScrollView>

        {/* Sticky Continue CTA Button */}
        <View style={styles.footer}>
          <Button
            title={submitting ? "Saving Profile..." : "Complete Setup"}
            onPress={handleContinue}
            loading={submitting}
            disabled={!firstName.trim() || !lastName.trim() || !occupation.trim()}
            size="large"
            style={styles.continueButton}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: 16,
  },
  statusBanner: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
    marginBottom: 16,
  },
  statusBannerText: {
    fontSize: 13,
    color: colors.primaryDark,
    fontWeight: '600',
  },
  errorBanner: {
    backgroundColor: '#FEF2F2',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#EF4444',
    marginBottom: 16,
  },
  errorBannerText: {
    fontSize: 13,
    color: '#991B1B',
    lineHeight: 18,
  },
  avatarPickerContainer: {
    alignItems: 'center',
    marginBottom: 28,
  },
  avatarTouchable: {
    position: 'relative',
  },
  cameraIconBadge: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primaryDark,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.white,
  },
  avatarHint: {
    marginTop: 8,
    fontSize: 13,
    fontWeight: '600',
    color: colors.primaryDark,
  },
  form: {
    gap: 18,
  },
  nameRow: {
    flexDirection: 'row',
    gap: 12,
  },
  nameField: {
    flex: 1,
  },
  fieldContainer: {
    width: '100%',
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  textInput: {
    height: 52,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.backgroundLight,
    paddingHorizontal: 16,
    fontSize: 15,
    color: colors.textPrimary,
    fontWeight: '500',
  },
  footer: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.white,
  },
  continueButton: {
    width: '100%',
  },
});
