import { BusinessRuleError, ErrorCode } from '../shared/errors/ErrorTypes';
import { getAttendanceStatus } from '../utils/statusCache';
import { logger } from '../utils/logger';

/**
 * Business rule validation for attendance operations
 */

/**
 * Validate check-in request
 * Business Rule: Prevent double check-in (cannot check-in while already checked-in)
 * 
 * @param employeeId - The employee ID attempting to check-in
 * @throws BusinessRuleError if employee is already checked-in
 */
export async function validateCheckIn(employeeId: number): Promise<void> {
  try {
    const status = await getAttendanceStatus(employeeId);

    if (status.currentStatus === 'checked-in') {
      logger.warn('Double check-in attempt prevented', {
        employeeId,
        currentStatus: status.currentStatus,
        lastEvent: status.lastEvent,
      });

      throw new BusinessRuleError(
        ErrorCode.DOUBLE_CHECKIN_NOT_ALLOWED,
        'Cannot check-in while already checked-in. Please check-out first.'
      );
    }

    logger.debug('Check-in validation passed', { employeeId });
  } catch (error) {
    // Re-throw BusinessRuleError as-is
    if (error instanceof BusinessRuleError) {
      throw error;
    }

    // Log and re-throw other errors
    logger.error('Check-in validation failed', {
      employeeId,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    throw error;
  }
}

/**
 * Validate check-out request
 * Business Rule: Prevent check-out without prior check-in
 * 
 * @param employeeId - The employee ID attempting to check-out
 * @throws BusinessRuleError if employee is not checked-in
 */
export async function validateCheckOut(employeeId: number): Promise<void> {
  try {
    const status = await getAttendanceStatus(employeeId);

    if (status.currentStatus === 'checked-out') {
      logger.warn('Check-out without check-in attempt prevented', {
        employeeId,
        currentStatus: status.currentStatus,
        lastEvent: status.lastEvent,
      });

      throw new BusinessRuleError(
        ErrorCode.CHECKOUT_WITHOUT_CHECKIN,
        'Cannot check-out without a prior check-in.'
      );
    }

    logger.debug('Check-out validation passed', { employeeId });
  } catch (error) {
    // Re-throw BusinessRuleError as-is
    if (error instanceof BusinessRuleError) {
      throw error;
    }

    // Log and re-throw other errors
    logger.error('Check-out validation failed', {
      employeeId,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    throw error;
  }
}
