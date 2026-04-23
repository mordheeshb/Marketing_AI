export type TrackingEvent = {
  eventName: string;
  category: string;
  timestamp: string;
  properties?: Record<string, any>;
};

export const trackEvent = (eventName: string, category: string, properties?: Record<string, any>) => {
  try {
    const event: TrackingEvent = {
      eventName,
      category,
      timestamp: new Date().toISOString(),
      properties,
    };

    // Terminal-style telemetry logging
    if (process.env.NODE_ENV !== 'production') {
      console.log(`%c📡 [TELEMETRY_NODE] %c${category.toUpperCase()} %c// ${eventName}`, 'color: #DFFF00; font-weight: bold;', 'color: #888888;', 'color: #ffffff;', properties || '');
    }

    // Persist securely to local storage for local analytics ingestion
    if (typeof window !== "undefined") {
      const existingStr = localStorage.getItem('sidaz_telemetry_events');
      let existing: TrackingEvent[] = [];
      if (existingStr) {
        existing = JSON.parse(existingStr);
      }
      
      // Store event, maintain moving window of last 500 events
      existing.unshift(event);
      if (existing.length > 500) existing.pop();
      
      localStorage.setItem('sidaz_telemetry_events', JSON.stringify(existing));
    }
  } catch (error) {
    console.warn("Failed to log telemetry event:", error);
  }
};
