import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { reportService } from '../services/reportService';
import { getUser, clearAuth } from '../utils/auth';
import { AttendanceSummary, ReportFilters } from '../types';
import '../styles/Reports.css';

type SortField = 'employeeName' | 'date' | 'checkInTime' | 'checkOutTime' | 'status' | 'workHours';
type SortDirection = 'asc' | 'desc';

const Reports: React.FC = () => {
  const navigate = useNavigate();
  const user = getUser();

  // Filter state
  const [filters, setFilters] = useState<ReportFilters>({
    startDate: '',
    endDate: '',
    employeeId: undefined,
    status: undefined,
    page: 1,
    limit: 10,
  });

  // Data state
  const [reports, setReports] = useState<AttendanceSummary[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Sorting state
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  // Export state
  const [exportFormat, setExportFormat] = useState<'csv' | 'json'>('csv');
  const [isExporting, setIsExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState('');

  // Fetch reports when filters change
  useEffect(() => {
    fetchReports();
  }, [filters]);

  const fetchReports = async () => {
    setIsLoading(true);
    setErrorMessage('');

    try {
      const response = await reportService.getReports(filters);
      setReports(response.data);
      setTotalRecords(response.pagination.total);
    } catch (error: any) {
      console.error('Failed to fetch reports:', error);
      if (error.response?.data?.error?.message) {
        setErrorMessage(error.response.data.error.message);
      } else {
        setErrorMessage('Failed to load reports. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleFilterChange = (field: keyof ReportFilters, value: any) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value || undefined,
      page: 1, // Reset to first page when filters change
    }));
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      // Toggle direction if same field
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      // Set new field with ascending direction
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handlePageChange = (newPage: number) => {
    setFilters((prev) => ({ ...prev, page: newPage }));
  };

  const handleLogout = () => {
    clearAuth();
    navigate('/login');
  };

  const handleExport = async () => {
    setIsExporting(true);
    setExportMessage('');
    setErrorMessage('');

    try {
      // Create filters without pagination for export
      const exportFilters: ReportFilters = {
        startDate: filters.startDate,
        endDate: filters.endDate,
        employeeId: filters.employeeId,
        status: filters.status,
      };

      const blob = await reportService.exportReports(exportFormat, exportFilters);

      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      
      // Generate filename with timestamp
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
      const extension = exportFormat === 'csv' ? 'csv' : 'json';
      link.download = `attendance-report-${timestamp}.${extension}`;
      
      // Trigger download
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      setExportMessage(`Report exported successfully as ${exportFormat.toUpperCase()}`);
      
      // Clear success message after 3 seconds
      setTimeout(() => {
        setExportMessage('');
      }, 3000);
    } catch (error: any) {
      console.error('Failed to export report:', error);
      if (error.response?.data?.error?.message) {
        setErrorMessage(error.response.data.error.message);
      } else {
        setErrorMessage('Failed to export report. Please try again.');
      }
    } finally {
      setIsExporting(false);
    }
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatTime = (timeString: string | null): string => {
    if (!timeString) return '-';
    return timeString;
  };

  const formatHours = (hours: number): string => {
    return hours.toFixed(2);
  };

  const getStatusBadgeClass = (status: string): string => {
    switch (status) {
      case 'present':
        return 'status-badge status-present';
      case 'late':
        return 'status-badge status-late';
      case 'early-leave':
        return 'status-badge status-early-leave';
      case 'absent':
        return 'status-badge status-absent';
      default:
        return 'status-badge';
    }
  };

  // Sort reports locally
  const sortedReports = [...reports].sort((a, b) => {
    let aValue: any = a[sortField];
    let bValue: any = b[sortField];

    // Handle null values
    if (aValue === null) return 1;
    if (bValue === null) return -1;

    // Convert to comparable values
    if (sortField === 'date') {
      aValue = new Date(aValue).getTime();
      bValue = new Date(bValue).getTime();
    } else if (typeof aValue === 'string') {
      aValue = aValue.toLowerCase();
      bValue = bValue.toLowerCase();
    }

    if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
    if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  const totalPages = Math.ceil(totalRecords / (filters.limit || 10));

  if (!user) {
    return null;
  }

  return (
    <div className="reports-container">
      <nav className="reports-nav">
        <div className="nav-brand">
          <h2>Attendance System</h2>
        </div>
        <div className="nav-menu">
          <button onClick={() => navigate('/dashboard')} className="nav-link">
            Dashboard
          </button>
          <button onClick={() => navigate('/reports')} className="nav-link active">
            Reports
          </button>
          <button onClick={handleLogout} className="nav-link logout">
            Logout
          </button>
        </div>
      </nav>

      <main className="reports-main">
        <div className="reports-header">
          <h1>Attendance Reports</h1>
          <p className="reports-subtitle">View and analyze attendance data</p>
        </div>

        {/* Filter Form */}
        <div className="filter-card">
          <h3>Filters</h3>
          <div className="filter-grid">
            <div className="filter-group">
              <label htmlFor="startDate">Start Date</label>
              <input
                type="date"
                id="startDate"
                value={filters.startDate || ''}
                onChange={(e) => handleFilterChange('startDate', e.target.value)}
                className="filter-input"
              />
            </div>

            <div className="filter-group">
              <label htmlFor="endDate">End Date</label>
              <input
                type="date"
                id="endDate"
                value={filters.endDate || ''}
                onChange={(e) => handleFilterChange('endDate', e.target.value)}
                className="filter-input"
              />
            </div>

            <div className="filter-group">
              <label htmlFor="employeeId">Employee ID</label>
              <input
                type="number"
                id="employeeId"
                placeholder="All employees"
                value={filters.employeeId || ''}
                onChange={(e) => handleFilterChange('employeeId', e.target.value ? parseInt(e.target.value) : undefined)}
                className="filter-input"
              />
            </div>

            <div className="filter-group">
              <label htmlFor="status">Status</label>
              <select
                id="status"
                value={filters.status || ''}
                onChange={(e) => handleFilterChange('status', e.target.value)}
                className="filter-input"
              >
                <option value="">All statuses</option>
                <option value="present">Present</option>
                <option value="late">Late</option>
                <option value="early-leave">Early Leave</option>
                <option value="absent">Absent</option>
              </select>
            </div>
          </div>

          <div className="filter-actions">
            <button
              onClick={() => {
                setFilters({
                  startDate: '',
                  endDate: '',
                  employeeId: undefined,
                  status: undefined,
                  page: 1,
                  limit: 10,
                });
              }}
              className="clear-filters-button"
            >
              Clear Filters
            </button>
          </div>
        </div>

        {/* Export Section */}
        <div className="export-card">
          <h3>Export Report</h3>
          <div className="export-controls">
            <div className="export-format-group">
              <label htmlFor="exportFormat">Format</label>
              <select
                id="exportFormat"
                value={exportFormat}
                onChange={(e) => setExportFormat(e.target.value as 'csv' | 'json')}
                className="export-format-select"
                disabled={isExporting}
              >
                <option value="csv">CSV</option>
                <option value="json">JSON</option>
              </select>
            </div>

            <button
              onClick={handleExport}
              disabled={isExporting || isLoading}
              className="export-button"
            >
              {isExporting ? (
                <>
                  <span className="export-spinner"></span>
                  Exporting...
                </>
              ) : (
                <>
                  ⬇ Export {exportFormat.toUpperCase()}
                </>
              )}
            </button>
          </div>
          <p className="export-hint">
            Export will include all records matching the current filters (without pagination)
          </p>
        </div>

        {/* Success Message */}
        {exportMessage && (
          <div className="message-banner success" role="status">
            ✓ {exportMessage}
          </div>
        )}

        {/* Error Message */}
        {errorMessage && (
          <div className="message-banner error" role="alert">
            ✗ {errorMessage}
          </div>
        )}

        {/* Reports Table */}
        <div className="table-card">
          <div className="table-header">
            <h3>Attendance Records</h3>
            <div className="table-info">
              {isLoading ? (
                <span>Loading...</span>
              ) : (
                <span>
                  Showing {reports.length} of {totalRecords} records
                </span>
              )}
            </div>
          </div>

          {isLoading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Loading reports...</p>
            </div>
          ) : reports.length === 0 ? (
            <div className="empty-state">
              <p>No attendance records found</p>
              <p className="empty-state-hint">Try adjusting your filters</p>
            </div>
          ) : (
            <>
              <div className="table-wrapper">
                <table className="reports-table">
                  <thead>
                    <tr>
                      <th onClick={() => handleSort('employeeName')} className="sortable">
                        Employee
                        {sortField === 'employeeName' && (
                          <span className="sort-indicator">
                            {sortDirection === 'asc' ? ' ▲' : ' ▼'}
                          </span>
                        )}
                      </th>
                      <th onClick={() => handleSort('date')} className="sortable">
                        Date
                        {sortField === 'date' && (
                          <span className="sort-indicator">
                            {sortDirection === 'asc' ? ' ▲' : ' ▼'}
                          </span>
                        )}
                      </th>
                      <th onClick={() => handleSort('checkInTime')} className="sortable">
                        Check-In
                        {sortField === 'checkInTime' && (
                          <span className="sort-indicator">
                            {sortDirection === 'asc' ? ' ▲' : ' ▼'}
                          </span>
                        )}
                      </th>
                      <th onClick={() => handleSort('checkOutTime')} className="sortable">
                        Check-Out
                        {sortField === 'checkOutTime' && (
                          <span className="sort-indicator">
                            {sortDirection === 'asc' ? ' ▲' : ' ▼'}
                          </span>
                        )}
                      </th>
                      <th onClick={() => handleSort('status')} className="sortable">
                        Status
                        {sortField === 'status' && (
                          <span className="sort-indicator">
                            {sortDirection === 'asc' ? ' ▲' : ' ▼'}
                          </span>
                        )}
                      </th>
                      <th onClick={() => handleSort('workHours')} className="sortable">
                        Hours
                        {sortField === 'workHours' && (
                          <span className="sort-indicator">
                            {sortDirection === 'asc' ? ' ▲' : ' ▼'}
                          </span>
                        )}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedReports.map((report) => (
                      <tr key={`${report.employeeId}-${report.date}`}>
                        <td>{report.employeeName}</td>
                        <td>{formatDate(report.date)}</td>
                        <td>{formatTime(report.checkInTime)}</td>
                        <td>{formatTime(report.checkOutTime)}</td>
                        <td>
                          <span className={getStatusBadgeClass(report.status)}>
                            {report.status}
                          </span>
                        </td>
                        <td>{formatHours(report.workHours)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination Controls */}
              <div className="pagination">
                <button
                  onClick={() => handlePageChange(filters.page! - 1)}
                  disabled={filters.page === 1}
                  className="pagination-button"
                >
                  Previous
                </button>

                <div className="pagination-info">
                  Page {filters.page} of {totalPages}
                </div>

                <button
                  onClick={() => handlePageChange(filters.page! + 1)}
                  disabled={filters.page === totalPages || totalPages === 0}
                  className="pagination-button"
                >
                  Next
                </button>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default Reports;
