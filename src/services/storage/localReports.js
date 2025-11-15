import AsyncStorage from '@react-native-async-storage/async-storage';

const REPORTS_KEY = '@safeher_reports';
const REPORTS_CACHE_KEY = '@safeher_reports_cache';
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

/**
 * Local Storage Service for Safety Reports
 * Replaces Firebase - no API keys needed!
 */

/**
 * Initialize with mock data if first time
 */
const initializeMockData = async () => {
  try {
    const existing = await AsyncStorage.getItem(REPORTS_KEY);
    if (!existing) {
      const mockReports = [
        {
          id: 'mock001',
          type: 'harassment',
          description: 'Catcalling reported',
          latitude: 37.2255,
          longitude: -80.4245,
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          status: 'active',
          severity: 'moderate',
        },
        {
          id: 'mock002',
          type: 'poor_lighting',
          description: 'Street light broken',
          latitude: 37.2285,
          longitude: -80.4195,
          timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
          status: 'active',
          severity: 'low',
        },
        {
          id: 'mock003',
          type: 'suspicious_activity',
          description: 'Person loitering',
          latitude: 37.2225,
          longitude: -80.4230,
          timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
          status: 'active',
          severity: 'moderate',
        },
        {
          id: 'mock004',
          type: 'harassment',
          description: 'Followed by stranger',
          latitude: 37.2270,
          longitude: -80.4210,
          timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
          status: 'active',
          severity: 'high',
        },
        {
          id: 'mock005',
          type: 'unsafe_area',
          description: 'Dark alley, no cameras',
          latitude: 37.2240,
          longitude: -80.4260,
          timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
          status: 'active',
          severity: 'moderate',
        },
      ];
      await AsyncStorage.setItem(REPORTS_KEY, JSON.stringify(mockReports));
    }
  } catch (error) {
    console.error('Error initializing mock data:', error);
  }
};

// Initialize on import
initializeMockData();

/**
 * Submit a new safety report
 */
export const submitSafetyReport = async (reportData) => {
  try {
    const report = {
      id: Date.now().toString(),
      ...reportData,
      timestamp: new Date().toISOString(),
      status: 'active',
      severity: determineSeverity(reportData.type),
    };

    const existingReports = await getAllReports();
    const updatedReports = [report, ...existingReports];

    await AsyncStorage.setItem(REPORTS_KEY, JSON.stringify(updatedReports));

    // Clear cache
    await AsyncStorage.removeItem(REPORTS_CACHE_KEY);

    return {
      success: true,
      reportId: report.id,
      message: 'Safety report submitted successfully',
    };
  } catch (error) {
    console.error('Error submitting report:', error);
    return {
      success: false,
      error: error.message,
      message: 'Failed to submit report. Please try again.',
    };
  }
};

/**
 * Get all reports from storage
 */
export const getAllReports = async () => {
  try {
    const reportsJson = await AsyncStorage.getItem(REPORTS_KEY);
    if (!reportsJson) return [];

    const reports = JSON.parse(reportsJson);
    return reports;
  } catch (error) {
    console.error('Error getting reports:', error);
    return [];
  }
};

/**
 * Get recent safety reports for a specific area
 */
export const getReportsForArea = async (bounds, maxReports = 50) => {
  try {
    const allReports = await getAllReports();

    const filteredReports = allReports.filter(
      report =>
        report.latitude >= bounds.south &&
        report.latitude <= bounds.north &&
        report.longitude >= bounds.west &&
        report.longitude <= bounds.east
    ).slice(0, maxReports);

    return {
      success: true,
      reports: filteredReports,
    };
  } catch (error) {
    console.error('Error fetching reports:', error);
    return {
      success: false,
      error: error.message,
      reports: [],
    };
  }
};

/**
 * Get recent reports (last 24 hours)
 */
export const getRecentReports = async (hoursBack = 24) => {
  try {
    const allReports = await getAllReports();
    const cutoffDate = new Date();
    cutoffDate.setHours(cutoffDate.getHours() - hoursBack);

    const recentReports = allReports.filter(report => {
      const reportDate = new Date(report.timestamp);
      return reportDate >= cutoffDate;
    });

    return {
      success: true,
      reports: recentReports,
    };
  } catch (error) {
    console.error('Error fetching recent reports:', error);
    return {
      success: false,
      error: error.message,
      reports: [],
    };
  }
};

/**
 * Get reports by type
 */
export const getReportsByType = async (reportType, maxReports = 50) => {
  try {
    const allReports = await getAllReports();

    const filteredReports = allReports
      .filter(report => report.type === reportType)
      .slice(0, maxReports);

    return {
      success: true,
      reports: filteredReports,
    };
  } catch (error) {
    console.error('Error fetching reports by type:', error);
    return {
      success: false,
      error: error.message,
      reports: [],
    };
  }
};

/**
 * Create heatmap data from reports
 */
export const generateHeatmapData = (reports) => {
  return reports.map(report => ({
    latitude: report.latitude,
    longitude: report.longitude,
    weight: getIncidentWeight(report.type),
  }));
};

/**
 * Get weight for different incident types
 */
const getIncidentWeight = (type) => {
  const weights = {
    assault: 10,
    harassment: 7,
    stalking: 8,
    suspicious_activity: 5,
    poor_lighting: 3,
    unsafe_area: 4,
    theft: 6,
  };

  return weights[type] || 5;
};

/**
 * Determine severity based on report type
 */
const determineSeverity = (type) => {
  const severities = {
    assault: 'high',
    stalking: 'high',
    harassment: 'moderate',
    suspicious_activity: 'moderate',
    unsafe_area: 'moderate',
    theft: 'moderate',
    poor_lighting: 'low',
    other: 'low',
  };

  return severities[type] || 'low';
};

/**
 * Report types for submission
 */
export const REPORT_TYPES = {
  HARASSMENT: 'harassment',
  ASSAULT: 'assault',
  STALKING: 'stalking',
  SUSPICIOUS_ACTIVITY: 'suspicious_activity',
  POOR_LIGHTING: 'poor_lighting',
  UNSAFE_AREA: 'unsafe_area',
  THEFT: 'theft',
  OTHER: 'other',
};

/**
 * Clear all reports (for testing)
 */
export const clearAllReports = async () => {
  try {
    await AsyncStorage.removeItem(REPORTS_KEY);
    await AsyncStorage.removeItem(REPORTS_CACHE_KEY);
    await initializeMockData();
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};
