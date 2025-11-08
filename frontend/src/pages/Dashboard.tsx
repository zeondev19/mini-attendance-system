import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { attendanceService } from '../services/attendanceService';
import { getUser, clearAuth } from '../utils/auth';
import { AttendanceStatus } from '../types';
import '../styles/Dashboard.css';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const user = getUser();
  
  const [status, setStatus] = useState<AttendanceStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [hasFetched, setHasFetched] = useState(false);

  // Fetch current attendance status on component mount
  useEffect(() => {
    if (user && !hasFetched) {
      setHasFetched(true);
      fetchAttendanceStatus();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run once on mount

  // Auto-clear messages after 5 seconds
  useEffect(() => {
    if (successMessage || errorMessage) {
      const timer = setTimeout(() => {
        setSuccessMessage('');
        setErrorMessage('');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [successMessage, errorMessage]);

  const fetchAttendanceStatus = async () => {
    if (!user) return;

    console.log('[Dashboard] Fetching status for user:', user.id);
    
    try {
      setIsLoading(true);
      const statusData = await attendanceService.getStatus(user.id);
      console.log('[Dashboard] Status received:', statusData);
      setStatus(statusData);
      setErrorMessage('');
    } catch (error: any) {
      console.error('[Dashboard] Failed to fetch attendance status:', error);
      if (error.response?.data?.error?.message) {
        setErrorMessage(error.response.data.error.message);
      } else {
        setErrorMessage('Failed to load attendance status. Please refresh the page.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleCheckIn = async () => {
    setActionLoading(true);
    setSuccessMessage('');
    setErrorMessage('');

    try {
      const record = await attendanceService.checkIn();
      
      // Update UI after successful check-in
      setStatus({
        employeeId: user!.id,
        currentStatus: 'checked-in',
        lastEvent: {
          type: 'check-in',
          timestamp: record.timestamp,
        },
      });
      
      setSuccessMessage('Successfully checked in!');
    } catch (error: any) {
      console.error('Check-in failed:', error);
      if (error.response?.data?.error?.message) {
        setErrorMessage(error.response.data.error.message);
      } else if (error.response?.status === 400) {
        setErrorMessage('You are already checked in. Please check out first.');
      } else {
        setErrorMessage('Failed to check in. Please try again.');
      }
    } finally {
      setActionLoading(false);
    }
  };

  const handleCheckOut = async () => {
    setActionLoading(true);
    setSuccessMessage('');
    setErrorMessage('');

    try {
      const record = await attendanceService.checkOut();
      
      // Update UI after successful check-out
      setStatus({
        employeeId: user!.id,
        currentStatus: 'checked-out',
        lastEvent: {
          type: 'check-out',
          timestamp: record.timestamp,
        },
      });
      
      setSuccessMessage('Successfully checked out!');
    } catch (error: any) {
      console.error('Check-out failed:', error);
      if (error.response?.data?.error?.message) {
        setErrorMessage(error.response.data.error.message);
      } else if (error.response?.status === 400) {
        setErrorMessage('You must check in before checking out.');
      } else {
        setErrorMessage('Failed to check out. Please try again.');
      }
    } finally {
      setActionLoading(false);
    }
  };

  const handleLogout = () => {
    clearAuth();
    navigate('/login');
  };

  const formatTimestamp = (timestamp: string): string => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (!user) {
    return null;
  }

  return (
    <div className="dashboard-container">
      <nav className="dashboard-nav">
        <div className="nav-brand">
          <h2>Attendance System</h2>
        </div>
        <div className="nav-menu">
          <button onClick={() => navigate('/dashboard')} className="nav-link active">
            Dashboard
          </button>
          <button onClick={() => navigate('/reports')} className="nav-link">
            Reports
          </button>
          <button onClick={handleLogout} className="nav-link logout">
            Logout
          </button>
        </div>
      </nav>

      <main className="dashboard-main">
        <div className="dashboard-header">
          <h1>Welcome, {user.name}!</h1>
          <p className="user-role">{user.role.charAt(0).toUpperCase() + user.role.slice(1)}</p>
        </div>

        {/* Success/Error Messages */}
        {successMessage && (
          <div className="message-banner success" role="alert">
            ✓ {successMessage}
          </div>
        )}
        
        {errorMessage && (
          <div className="message-banner error" role="alert">
            ✗ {errorMessage}
          </div>
        )}

        {/* Attendance Status Card */}
        <div className="status-card">
          <h2>Attendance Status</h2>
          
          {isLoading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Loading status...</p>
            </div>
          ) : status ? (
            <>
              <div className="status-info">
                <div className="status-badge" data-status={status.currentStatus}>
                  {status.currentStatus === 'checked-in' ? '● Checked In' : '○ Checked Out'}
                </div>
                
                {status.lastEvent && (
                  <div className="last-event">
                    <p className="event-label">Last Activity:</p>
                    <p className="event-details">
                      {status.lastEvent.type === 'check-in' ? 'Checked in' : 'Checked out'} at{' '}
                      {formatTimestamp(status.lastEvent.timestamp)}
                    </p>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="action-buttons">
                {status.currentStatus === 'checked-out' ? (
                  <button
                    onClick={handleCheckIn}
                    disabled={actionLoading}
                    className="action-button check-in"
                  >
                    {actionLoading ? 'Processing...' : 'Check In'}
                  </button>
                ) : (
                  <button
                    onClick={handleCheckOut}
                    disabled={actionLoading}
                    className="action-button check-out"
                  >
                    {actionLoading ? 'Processing...' : 'Check Out'}
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="error-state">
              <p>Unable to load attendance status</p>
              <button onClick={fetchAttendanceStatus} className="retry-button">
                Retry
              </button>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="quick-actions">
          <h3>Quick Actions</h3>
          <div className="action-grid">
            <button onClick={() => navigate('/reports')} className="quick-action-card">
              <span className="action-icon">📊</span>
              <span className="action-title">View Reports</span>
              <span className="action-description">Check your attendance history</span>
            </button>
            <button onClick={fetchAttendanceStatus} className="quick-action-card">
              <span className="action-icon">🔄</span>
              <span className="action-title">Refresh Status</span>
              <span className="action-description">Update attendance status</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
