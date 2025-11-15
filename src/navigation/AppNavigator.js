import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../constants/Colors';

// Import screens (placeholders for now)
import HomeScreen from '../screens/HomeScreen';
import MapNavigationScreen from '../screens/MapNavigationScreen';
import SafetyAdvisorScreen from '../screens/SafetyAdvisorScreen';
import ProfileSetupScreen from '../screens/ProfileSetupScreen';
import CommunityReportScreen from '../screens/CommunityReportScreen';
import EmergencyContactsScreen from '../screens/EmergencyContactsScreen';
import HeatmapScreen from '../screens/HeatmapScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

/**
 * Main Tab Navigator
 */
function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          switch (route.name) {
            case 'Home':
              iconName = focused ? 'home' : 'home-outline';
              break;
            case 'Navigate':
              iconName = focused ? 'map' : 'map-outline';
              break;
            case 'Advisor':
              iconName = focused ? 'chatbubbles' : 'chatbubbles-outline';
              break;
            case 'Reports':
              iconName = focused ? 'warning' : 'warning-outline';
              break;
            case 'Profile':
              iconName = focused ? 'person' : 'person-outline';
              break;
            default:
              iconName = 'help-circle-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textSecondary,
        tabBarStyle: {
          backgroundColor: Colors.background,
          borderTopColor: Colors.border,
          paddingBottom: 5,
          height: 60,
        },
        headerStyle: {
          backgroundColor: Colors.primary,
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: 'SafeHer AI' }}
      />
      <Tab.Screen
        name="Navigate"
        component={MapNavigationScreen}
        options={{ title: 'Safe Routes' }}
      />
      <Tab.Screen
        name="Advisor"
        component={SafetyAdvisorScreen}
        options={{ title: 'HerGuardian AI' }}
      />
      <Tab.Screen
        name="Reports"
        component={CommunityReportScreen}
        options={{ title: 'Community' }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileSetupScreen}
        options={{ title: 'Profile' }}
      />
    </Tab.Navigator>
  );
}

/**
 * Root Stack Navigator (for modals and additional screens)
 */
export default function AppNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="MainTabs" component={TabNavigator} />
      <Stack.Screen
        name="EmergencyContacts"
        component={EmergencyContactsScreen}
        options={{
          headerShown: true,
          title: 'Emergency Contacts',
          headerStyle: { backgroundColor: Colors.primary },
          headerTintColor: '#fff',
        }}
      />
      <Stack.Screen
        name="Heatmap"
        component={HeatmapScreen}
        options={{
          headerShown: true,
          title: 'Safety Heatmap',
          headerStyle: { backgroundColor: Colors.primary },
          headerTintColor: '#fff',
        }}
      />
    </Stack.Navigator>
  );
}
