import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, ActivityIndicator } from 'react-native';
import AuthStack from './AuthStack';
import MainTabNavigator from './MainTabNavigator';
import DiscoverSearchScreen from '../screens/Discover/DiscoverSearchScreen';
import ConnectedAccountsScreen from '../screens/Discover/ConnectedAccountsScreen';
import ChatDetailScreen from '../screens/Chat/ChatDetailScreen';
import ShareToChatScreen from '../screens/Chat/ShareToChatScreen';
import CreatePostScreen from '../screens/CreatePost/CreatePostScreen';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme/colors';

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  const { authToken, isOnboarded, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.white }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const isAuthenticated = !!authToken && isOnboarded;

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!isAuthenticated ? (
        <Stack.Screen name="Auth" component={AuthStack} />
      ) : (
        <Stack.Group>
          <Stack.Screen name="MainTabs" component={MainTabNavigator} />
          <Stack.Screen
            name="DiscoverSearch"
            component={DiscoverSearchScreen}
            options={{ animation: 'fade' }}
          />
          <Stack.Screen
            name="ConnectedAccounts"
            component={ConnectedAccountsScreen}
            options={{ animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="ChatDetail"
            component={ChatDetailScreen}
            options={{ animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="ShareToChat"
            component={ShareToChatScreen}
            options={{
              presentation: 'modal',
              animation: 'slide_from_bottom',
            }}
          />
          <Stack.Screen
            name="CreatePost"
            component={CreatePostScreen}
            options={{
              presentation: 'modal',
              animation: 'slide_from_bottom',
            }}
          />
        </Stack.Group>
      )}
    </Stack.Navigator>
  );
}
