import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const UserContext = createContext();

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within UserProvider');
  }
  return context;
};

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [riskProfile, setRiskProfile] = useState('MODERATE');
  const [emergencyContacts, setEmergencyContacts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load user data from storage
  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const userData = await AsyncStorage.getItem('user_data');
      const profileData = await AsyncStorage.getItem('risk_profile');
      const contactsData = await AsyncStorage.getItem('emergency_contacts');

      if (userData) setUser(JSON.parse(userData));
      if (profileData) setRiskProfile(profileData);
      if (contactsData) setEmergencyContacts(JSON.parse(contactsData));
    } catch (error) {
      console.error('Error loading user data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateUser = async (userData) => {
    try {
      await AsyncStorage.setItem('user_data', JSON.stringify(userData));
      setUser(userData);
    } catch (error) {
      console.error('Error updating user:', error);
    }
  };

  const updateRiskProfile = async (profile) => {
    try {
      await AsyncStorage.setItem('risk_profile', profile);
      setRiskProfile(profile);
    } catch (error) {
      console.error('Error updating risk profile:', error);
    }
  };

  const updateEmergencyContacts = async (contacts) => {
    try {
      await AsyncStorage.setItem('emergency_contacts', JSON.stringify(contacts));
      setEmergencyContacts(contacts);
    } catch (error) {
      console.error('Error updating emergency contacts:', error);
    }
  };

  const value = {
    user,
    riskProfile,
    emergencyContacts,
    isLoading,
    updateUser,
    updateRiskProfile,
    updateEmergencyContacts,
  };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};
