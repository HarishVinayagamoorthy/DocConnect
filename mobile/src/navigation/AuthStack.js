import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import WelcomeLoginScreen from '../screens/Auth/WelcomeLoginScreen';
import OtpVerifyScreen from '../screens/Auth/OtpVerifyScreen';
import ProfileSetupScreen from '../screens/Onboarding/ProfileSetupScreen';

const Stack = createNativeStackNavigator();

export default function AuthStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="WelcomeLogin" component={WelcomeLoginScreen} />
      <Stack.Screen name="OtpVerify" component={OtpVerifyScreen} />
      <Stack.Screen name="ProfileSetup" component={ProfileSetupScreen} />
    </Stack.Navigator>
  );
}
