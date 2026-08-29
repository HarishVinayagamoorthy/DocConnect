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
  const [uploadingImage, setUploadingImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { completeProfile } = useAuth();

  const handlePickImage = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert('Permission Denied', 'Permission to access your gallery is required to upload a profile picture.');
        return;
      }

      const pickerResult = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        base64: true,
      });

      if (!pickerResult.canceled && pickerResult.assets && pickerResult.assets.length > 0) {
        const asset = pickerResult.assets[0];
        setAvatarUri(asset.uri);

        // Upload to Cloudinary via backend
        try {
          setUploadingImage(true);
          const base64Data = asset.base64 ? `data:image/jpeg;base64,${asset.base64}` : asset.uri;
          const uploadRes = await uploadApi.uploadImage(base64Data);
          if (uploadRes.success && uploadRes.data?.url) {
            setAvatarUri(uploadRes.data.url);
          }
        } catch (uploadErr) {
          console.warn('Backend upload failed, keeping local uri', uploadErr);
        } finally {
          setUploadingImage(false);
        }
      }
    } catch (e) {
      console.error('Image picker error', e);
      Alert.alert('Error', 'Failed to pick image');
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
      const fullName = `Dr. ${firstName.trim()} ${lastName.trim()}`.replace(/^Dr\.\s*Dr\./, 'Dr.');
      await completeProfile({
        fullName,
        occupation: occupation.trim(),
        profileImageUrl: avatarUri || '',
      });
      // AuthContext will update isOnboarded and switch navigation to MainTabs
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to complete profile setup');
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

          {/* 100px Circular Avatar Picker with Camera Overlay */}
          <View style={styles.avatarPickerContainer}>
            <TouchableOpacity
              style={styles.avatarTouchable}
              onPress={handlePickImage}
              activeOpacity={0.8}
              disabled={uploadingImage}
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
            title="Complete Setup"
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
    paddingTop: 32,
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
    marginBottom: 24,
  },
  avatarPickerContainer: {
    alignItems: 'center',
    marginBottom: 32,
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
