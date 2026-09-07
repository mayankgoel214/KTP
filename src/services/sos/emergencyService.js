import * as SMS from 'expo-sms';
import * as Notifications from 'expo-notifications';
import { SOS_CONFIG } from '../../constants/Config';

/**
 * Emergency SOS Service
 * Handles emergency triggers, notifications, and contact alerts
 */

/**
 * Trigger SOS alert
 */
export const triggerSOS = async (params) => {
  const {
    location,
    emergencyContacts,
    reason = 'Emergency SOS triggered',
    audioData = null,
    photoData = null,
  } = params;

  try {
    console.log('🚨 SOS TRIGGERED');

    // 1. Send SMS to emergency contacts
    const smsResult = await sendEmergencySMS(location, emergencyContacts, reason);

    // 2. Send local notification
    await sendEmergencyNotification(reason);

    // 3. Log emergency data (would send to backend in production)
    const emergencyLog = {
      timestamp: new Date().toISOString(),
      location,
      reason,
      contacts: emergencyContacts,
      audioIncluded: !!audioData,
      photoIncluded: !!photoData,
    };

    console.log('Emergency log:', emergencyLog);

    // 4. Start location sharing (would be real-time in production)
    // This would typically start a background task that continuously updates location

    // SMS is the primary alert, so its outcome is the SOS outcome. Reporting
    // success when the message never left would be the worst possible lie here.
    return {
      success: smsResult.success,
      message: smsResult.success
        ? 'SOS alert sent successfully'
        : `SOS alert NOT sent: ${smsResult.error || 'the message was not confirmed as sent'}`,
      smsStatus: smsResult,
      emergencyLog,
    };
  } catch (error) {
    console.error('Error triggering SOS:', error);
    return {
      success: false,
      error: error.message,
      message: 'Failed to send SOS alert',
    };
  }
};

/**
 * Send emergency SMS to contacts
 */
export const sendEmergencySMS = async (location, contacts, reason) => {
  try {
    const isAvailable = await SMS.isAvailableAsync();

    if (!isAvailable) {
      console.warn('SMS not available on this device');
      return { success: false, error: 'SMS not available' };
    }

    const message = buildEmergencyMessage(location, reason);
    const phoneNumbers = contacts.map(contact => contact.phone);

    const { result } = await SMS.sendSMSAsync(phoneNumbers, message);

    return {
      success: result === 'sent',
      result,
      recipients: phoneNumbers.length,
    };
  } catch (error) {
    console.error('Error sending emergency SMS:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Build emergency message text
 */
const buildEmergencyMessage = (location, reason) => {
  const locationText = location
    ? `https://maps.google.com/?q=${location.latitude},${location.longitude}`
    : 'Location unavailable';

  return `🚨 EMERGENCY ALERT - SafeHer AI

${reason}

Location: ${locationText}

Time: ${new Date().toLocaleString()}

This is an automated emergency alert. Please check on the sender immediately.`;
};

/**
 * Send emergency notification
 */
export const sendEmergencyNotification = async (reason) => {
  try {
    // Notifications work in production builds, limited in Expo Go
    // This is optional - SMS is the primary alert method
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '🚨 SOS Triggered',
        body: `Emergency alert sent: ${reason}`,
        sound: true,
        priority: Notifications.AndroidNotificationPriority.MAX,
      },
      trigger: null, // Immediate notification
    });

    return { success: true };
  } catch (error) {
    // Report the failure. SMS is the primary alert and is reported separately,
    // but a notification that never fired must not read as one that did.
    console.error('Emergency notification failed:', error.message);
    return { success: false, error: error.message };
  }
};

/**
 * Cancel active SOS
 */
export const cancelSOS = async () => {
  try {
    // Send cancellation notification (optional, works in production builds)
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'SOS Cancelled',
        body: 'Emergency alert has been cancelled',
        sound: false,
      },
      trigger: null,
    }).catch(() => console.log('Notification not available'));

    // In production, this would notify emergency contacts
    console.log('SOS cancelled');

    return {
      success: true,
      message: 'SOS cancelled successfully',
    };
  } catch (error) {
    console.error('Error cancelling SOS:', error);
    return {
      success: true, // Still return success
      message: 'SOS cancelled successfully',
    };
  }
};

/**
 * Setup notifications (optional - works in production builds)
 */
export const setupNotifications = async () => {
  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.log('Notification permission not granted (expected in Expo Go)');
      return false;
    }

    // Configure notification handler
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
      }),
    });

    return true;
  } catch (error) {
    // Expected in Expo Go - notifications work in production builds
    console.log('Notifications not available (expected in Expo Go)');
    return false;
  }
};

/**
 * Send check-in reminder (optional - works in production builds)
 */
export const sendCheckInReminder = async () => {
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'SafeHer Check-In',
        body: 'Are you okay? Tap to check in.',
        sound: true,
        data: { type: 'check_in' },
      },
      trigger: null,
    });

    return { success: true };
  } catch (error) {
    // Expected in Expo Go - notifications work in production builds
    console.log('Check-in notification not available (expected in Expo Go)');
    return { success: false };
  }
};

/**
 * Check if phone numbers are valid
 */
export const validateEmergencyContacts = (contacts) => {
  if (!contacts || contacts.length === 0) {
    return {
      valid: false,
      message: 'Please add at least one emergency contact',
    };
  }

  const invalidContacts = contacts.filter(
    contact => !contact.phone || contact.phone.length < 10
  );

  if (invalidContacts.length > 0) {
    return {
      valid: false,
      message: 'Some contacts have invalid phone numbers',
      invalidContacts,
    };
  }

  return {
    valid: true,
    message: 'All contacts valid',
  };
};
