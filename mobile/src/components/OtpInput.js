import React, { useRef, useState, useEffect } from 'react';
import { View, TextInput, StyleSheet, Pressable } from 'react-native';
import { colors } from '../theme/colors';

export default function OtpInput({ length = 6, code = '', onCodeChanged }) {
  const inputRefs = useRef([]);
  const [digits, setDigits] = useState(Array(length).fill(''));
  const [focusedIndex, setFocusedIndex] = useState(0);

  useEffect(() => {
    if (code !== undefined) {
      const codeArray = code.split('').slice(0, length);
      const newDigits = Array(length).fill('');
      codeArray.forEach((char, idx) => {
        newDigits[idx] = char;
      });
      setDigits(newDigits);
    }
  }, [code, length]);

  const handleChange = (text, index) => {
    // Handle paste of complete 6-digit code
    if (text.length > 1) {
      const pastedDigits = text.replace(/[^0-9]/g, '').slice(0, length).split('');
      const updatedDigits = [...digits];
      pastedDigits.forEach((char, idx) => {
        updatedDigits[idx] = char;
      });
      setDigits(updatedDigits);
      onCodeChanged(updatedDigits.join(''));
      const nextFocus = Math.min(pastedDigits.length, length - 1);
      inputRefs.current[nextFocus]?.focus();
      return;
    }

    const cleanChar = text.replace(/[^0-9]/g, '');
    const updated = [...digits];
    updated[index] = cleanChar;
    setDigits(updated);
    onCodeChanged(updated.join(''));

    if (cleanChar && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === 'Backspace') {
      if (!digits[index] && index > 0) {
        const updated = [...digits];
        updated[index - 1] = '';
        setDigits(updated);
        onCodeChanged(updated.join(''));
        inputRefs.current[index - 1]?.focus();
      }
    }
  };

  return (
    <View style={styles.container}>
      {Array(length).fill(0).map((_, index) => {
        const isFocused = focusedIndex === index;
        const hasValue = !!digits[index];

        return (
          <TextInput
            key={index}
            ref={(ref) => (inputRefs.current[index] = ref)}
            style={[
              styles.box,
              isFocused && styles.boxFocused,
              hasValue && styles.boxFilled,
            ]}
            keyboardType="number-pad"
            maxLength={1}
            value={digits[index] || ''}
            onChangeText={(text) => handleChange(text, index)}
            onKeyPress={(e) => handleKeyPress(e, index)}
            onFocus={() => setFocusedIndex(index)}
            onBlur={() => setFocusedIndex(-1)}
            selectTextOnFocus
            textAlign="center"
            accessibilityLabel={`OTP digit ${index + 1}`}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginVertical: 20,
    gap: 8,
  },
  box: {
    flex: 1,
    height: 54,
    borderRadius: 12,
    backgroundColor: colors.backgroundLight,
    borderWidth: 1.5,
    borderColor: colors.border,
    fontSize: 22,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  boxFocused: {
    borderColor: colors.primary,
    backgroundColor: colors.white,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  boxFilled: {
    borderColor: colors.primaryDark,
    backgroundColor: colors.white,
  },
});
