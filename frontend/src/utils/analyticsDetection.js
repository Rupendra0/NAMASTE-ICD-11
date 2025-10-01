// Analytics Detection Utility
// Helps detect if analytics requests are being blocked by ad-blockers

let analyticsBlocked = null;
let analyticsTestDone = false;

/**
 * Test if analytics endpoints are accessible
 * This helps provide better user experience when analytics are blocked
 */
export const testAnalyticsAvailability = async () => {
  if (analyticsTestDone) {
    return !analyticsBlocked;
  }

  try {
    // Create a simple test request that shouldn't affect actual analytics
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);

    const response = await fetch('/api/analytics/dashboard', {
      method: 'GET',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json'
      }
    });

    clearTimeout(timeoutId);
    analyticsBlocked = !response.ok;
    analyticsTestDone = true;
    
    return response.ok;
  } catch (error) {
    analyticsBlocked = true;
    analyticsTestDone = true;
    
    // Check if it's a network error or blocking
    if (error.name === 'AbortError') {
      console.debug('Analytics endpoint timeout - likely blocked');
    } else {
      console.debug('Analytics unavailable:', error.message);
    }
    
    return false;
  }
};

/**
 * Check if analytics is currently detected as blocked
 */
export const isAnalyticsBlocked = () => {
  return analyticsBlocked === true;
};

/**
 * Reset analytics detection state (useful for retrying)
 */
export const resetAnalyticsDetection = () => {
  analyticsBlocked = null;
  analyticsTestDone = false;
};

/**
 * Get a user-friendly message about analytics status
 */
export const getAnalyticsStatusMessage = () => {
  if (analyticsBlocked === null) {
    return 'Analytics status unknown';
  } else if (analyticsBlocked) {
    return 'Analytics disabled (likely blocked by ad-blocker)';
  } else {
    return 'Analytics available';
  }
};

export default {
  testAnalyticsAvailability,
  isAnalyticsBlocked,
  resetAnalyticsDetection,
  getAnalyticsStatusMessage
};