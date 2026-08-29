import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StyleSheet, View } from 'react-native';
import HomeScreen from '../screens/Home/HomeScreen';
import DiscoverAllScreen from '../screens/Discover/DiscoverAllScreen';
import ChatListScreen from '../screens/Chat/ChatListScreen';
import Icon from '../components/Icon';
import { colors } from '../../theme/colors';

const Tab = createBottomTabNavigator();

export default function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabBarLabel,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Home' || route.name === 'HomeTab') {
            iconName = 'home';
          } else if (route.name === 'Discover' || route.name === 'DiscoverTab') {
            iconName = 'search';
          } else if (route.name === 'Chat' || route.name === 'ChatTab') {
            iconName = 'chats';
          }

          return (
            <View style={styles.iconWrapper}>
              <Icon
                name={iconName}
                size={24}
                color={color}
                focused={focused}
              />
            </View>
          );
        },
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarLabel: 'Home' }}
      />
      <Tab.Screen
        name="Discover"
        component={DiscoverAllScreen}
        options={{ tabBarLabel: 'Discover' }}
      />
      <Tab.Screen
        name="Chat"
        component={ChatListScreen}
        options={{ tabBarLabel: 'Chat' }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.white,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    height: 60,
    paddingBottom: 8,
    paddingTop: 6,
  },
  tabBarLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  iconWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
