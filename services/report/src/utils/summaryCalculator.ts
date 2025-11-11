import { logger } from './logger';

/**
 * Calculate work hours between check-in and check-out times
 * @param checkInTime - Time string in HH:MM:SS format
 * @param checkOutTime - Time string in HH:MM:SS format
 * @returns Work hours as decimal (e.g., 8.5 for 8 hours 30 minutes)
 */
export function calculateWorkHours(
  checkInTime: string | null,
  checkOutTime: string | null
): number {
  if (!checkInTime || !checkOutTime) {
    return 0;
  }

  try {
    // Parse time strings (HH:MM:SS format)
    const [checkInHours, checkInMinutes, checkInSeconds] = checkInTime
      .split(':')
      .map(Number);
    const [checkOutHours, checkOutMinutes, checkOutSeconds] = checkOutTime
      .split(':')
      .map(Number);

    // Convert to total minutes
    const checkInTotalMinutes = checkInHours * 60 + checkInMinutes + checkInSeconds / 60;
    const checkOutTotalMinutes = checkOutHours * 60 + checkOutMinutes + checkOutSeconds / 60;

    // Calculate difference in hours
    const diffMinutes = checkOutTotalMinutes - checkInTotalMinutes;
    const workHours = diffMinutes / 60;

    // Round to 2 decimal places
    return Math.max(0, Math.round(workHours * 100) / 100);
  } catch (error) {
    logger.error('Failed to calculate work hours', {
      checkInTime,
      checkOutTime,
      error: (error as Error).message,
    });
    return 0;
  }
}

/**
 * Calculate attendance status based on check-in/out times
 * Business rules:
 * - absent: No check-in
 * - late: Check-in after 09:00
 * - early-leave: Check-out before 17:00 (and checked in)
 * - present: Normal attendance (checked in on time, checked out on time or still working)
 * 
 * @param checkInTime - Time string in HH:MM:SS format
 * @param checkOutTime - Time string in HH:MM:SS format
 * @returns Status: 'present' | 'late' | 'early-leave' | 'absent'
 */
export function calculateStatus(
  checkInTime: string | null,
  checkOutTime: string | null
): 'present' | 'late' | 'early-leave' | 'absent' {
  // No check-in means absent
  if (!checkInTime) {
    return 'absent';
  }

  try {
    // Parse check-in time
    const [checkInHours, checkInMinutes] = checkInTime.split(':').map(Number);
    const checkInTotalMinutes = checkInHours * 60 + checkInMinutes;

    // Define thresholds (in minutes from midnight)
    const LATE_THRESHOLD = 9 * 60; // 09:00
    const EARLY_LEAVE_THRESHOLD = 17 * 60; // 17:00

    const isLate = checkInTotalMinutes > LATE_THRESHOLD;

    // If there's a check-out time, check for early leave
    if (checkOutTime) {
      const [checkOutHours, checkOutMinutes] = checkOutTime.split(':').map(Number);
      const checkOutTotalMinutes = checkOutHours * 60 + checkOutMinutes;
      const isEarlyLeave = checkOutTotalMinutes < EARLY_LEAVE_THRESHOLD;

      // Priority: late takes precedence over early-leave
      if (isLate) {
        return 'late';
      }
      if (isEarlyLeave) {
        return 'early-leave';
      }
      return 'present';
    }

    // No check-out yet
    return isLate ? 'late' : 'present';
  } catch (error) {
    logger.error('Failed to calculate status', {
      checkInTime,
      checkOutTime,
      error: (error as Error).message,
    });
    // Default to present if we have a check-in but calculation fails
    return 'present';
  }
}

/**
 * Extract date from ISO timestamp in Asia/Jakarta timezone
 * @param timestamp - ISO 8601 timestamp string or MySQL datetime string
 * @returns Date string in YYYY-MM-DD format (in Asia/Jakarta timezone)
 */
export function extractDate(timestamp: string): string {
  try {
    const date = new Date(timestamp);
    // Convert to Asia/Jakarta timezone (UTC+7)
    const jakartaDate = new Date(date.toLocaleString('en-US', { timeZone: 'Asia/Jakarta' }));
    const year = jakartaDate.getFullYear();
    const month = (jakartaDate.getMonth() + 1).toString().padStart(2, '0');
    const day = jakartaDate.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  } catch (error) {
    logger.error('Failed to extract date from timestamp', {
      timestamp,
      error: (error as Error).message,
    });
    throw error;
  }
}

/**
 * Extract time from ISO timestamp in Asia/Jakarta timezone
 * @param timestamp - ISO 8601 timestamp string or MySQL datetime string
 * @returns Time string in HH:MM:SS format (in Asia/Jakarta timezone)
 */
export function extractTime(timestamp: string): string {
  try {
    const date = new Date(timestamp);
    // Convert to Asia/Jakarta timezone (UTC+7)
    const jakartaDate = new Date(date.toLocaleString('en-US', { timeZone: 'Asia/Jakarta' }));
    const hours = jakartaDate.getHours().toString().padStart(2, '0');
    const minutes = jakartaDate.getMinutes().toString().padStart(2, '0');
    const seconds = jakartaDate.getSeconds().toString().padStart(2, '0');
    return `${hours}:${minutes}:${seconds}`;
  } catch (error) {
    logger.error('Failed to extract time from timestamp', {
      timestamp,
      error: (error as Error).message,
    });
    throw error;
  }
}
