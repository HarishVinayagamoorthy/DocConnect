import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import Button from '../../components/Button';
import OtpInput from '../../components/OtpInput';
import Icon from '../../components/Icon';
import { useAuth } from '../../context/AuthContext';

export default function OtpVerifyScreen({ navigation, route }) {
  const phone = route.params?.phone || '+91 9360658599';
  const [code, setCode] = useState('');
  const [countdown, setCountdown] = useState(30);
  const [canResend, setCanResend] = useState(false);
  const [loading, setLoading] = useState(false);
  const { verifyOtp, sendOtp } = useAuth();

  useEffect(() => {
    let timer = null;
    if (countdown > 0) {
      timer = setInterval(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
    } else {
      setCanResend(true);
    }
    return () => clearInterval(timer);
  }, [countdown]);

  const handleResend = async () => {
    if (!canResend) return;
    try {
      await sendOtp(phone);
      setCountdown(30);
      setCanResend(false);
      Alert.alert('Code Sent', 'A fresh verification code has been sent.');
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to resend code');
    }
  };

  const handleVerify = async () => {
    if (code.length < 6) {
      Alert.alert('Incomplete Code', 'Please enter all 6 digits.');
      return;
    }

    try {
      setLoading(true);
      const result = await verifyOtp(code);
      if (result.isOnboarded) {
        // User already has complete profile, navigation root will switch to MainTabs
      } else {
        // Navigate to Profile Setup onboarding screen
        navigation.navigate('ProfileSetup');
      }
    } catch (error) {
      Alert.alert('Verification Failed', 'Invalid verification code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatCountdown = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Back navigation */}
        <View style={styles.topNav}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Icon name="back" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          <Text style={[typography.h1, styles.title]}>Verify your number</Text>
          <Text style={[typography.b2, styles.subtitle]}>
            We've sent a 6-digit verification code to{' '}
            <Text style={styles.phoneHighlight}>{phone}</Text>
          </Text>

          {/* 6 Digit OTP Inputs */}
          <OtpInput
            length={6}
            code={code}
            onCodeChanged={setCode}
          />

          {/* Resend Cooldown */}
          <View style={styles.resendContainer}>
            {canResend ? (
              <TouchableOpacity onPress={handleResend} activeOpacity={0.7}>
                <Text style={styles.resendActiveText}>Resend code</Text>
              </TouchableOpacity>
            ) : (
              <Text style={styles.resendCooldownText}>
                Resend code in{' '}
                <Text style={styles.timerText}>{formatCountdown(countdown)}</Text>
              </Text>
            )}
          </View>
        </View>

        {/* Sticky Verify CTA */}
        <View style={styles.footer}>
          <Button
            title="Verify & Continue"
            onPress={handleVerify}
            loading={loading}
            disabled={code.length < 6}
            size="large"
            style={styles.verifyButton}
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
    justifyContent: 'space-between',
  },
  topNav: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  backButton: {
    padding: 8,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: colors.textSecondary,
    lineHeight: 22,
    marginBottom: 16,
  },
  phoneHighlight: {
    fontWeight: '700',
    color: colors.textPrimary,
  },
  resendContainer: {
    alignItems: 'center',
    marginTop: 16,
  },
  resendActiveText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  resendCooldownText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  timerText: {
    fontWeight: '700',
    color: colors.textPrimary,
  },
  footer: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.white,
  },
  verifyButton: {
    width: '100%',
  },
});
