import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Calendar, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Plus, 
  Search, 
  Building, 
  Briefcase, 
  Mail, 
  Trash2, 
  Edit, 
  Check, 
  X, 
  LogIn, 
  LogOut, 
  Activity, 
  AlertCircle,
  UserCheck,
  UserX
} from 'lucide-react';

interface Employee {
  id: string;
  name: string;
  email: string;
  department: string;
  role: string;
  status: 'Active' | 'On Leave' | 'Suspended';
  joinDate: string;
}

interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  leaveType: 'Annual' | 'Sick' | 'Casual' | 'Maternity' | 'Paternity';
  startDate: string;
  endDate: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  requestedAt: string;
}

interface AttendanceLog {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string;
  checkIn: string;
  checkOut?: string;
  status: 'On Time' | 'Late' | 'Absent' | 'Half Day';
}

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'employees' | 'leaves' | 'attendance'>('dashboard');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [attendance, setAttendance] = useState<AttendanceLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Search & Filter states
  const [empSearch, setEmpSearch] = useState('');
  const [empDeptFilter, setEmpDeptFilter] = useState('All');

  // Modals/Forms states
  const [showAddEmpModal, setShowAddEmpModal] = useState(false);
  const [showEditEmpModal, setShowEditEmpModal] = useState(false);
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [showCheckInModal, setShowCheckInModal] = useState(false);

  // Form inputs
  const [newEmp, setNewEmp] = useState({
    name: '',
    email: '',
    department: 'Engineering',
    role: '',
    status: 'Active' as const,
    joinDate: new Date().toISOString().split('T')[0]
  });

  const [selectedEmp, setSelectedEmp] = useState<Employee | null>(null);

  const [newLeave, setNewLeave] = useState({
    employeeId: '',
    leaveType: 'Annual' as const,
    startDate: '',
    endDate: '',
    reason: ''
  });

  const [checkInForm, setCheckInForm] = useState({
    employeeId: '',
    checkInTime: '',
    checkOutTime: ''
  });

  // Fetch all data
  const fetchData = async () => {
    try {
      setLoading(true);
      const [empRes, leaveRes, attRes] = await Promise.all([
        fetch('/api/employees'),
        fetch('/api/leaves'),
        fetch('/api/attendance')
      ]);

      if (!empRes.ok || !leaveRes.ok || !attRes.ok) {
        throw new Error('Failed to fetch data from server');
      }

      const empData = await empRes.json();
      const leaveData = await leaveRes.json();
      const attData = await attRes.json();

      setEmployees(empData);
      setLeaves(leaveData);
      setAttendance(attData);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'An error occurred while fetching data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Handlers
  const handleAddEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/employees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newEmp)
      });
      if (!res.ok) throw new Error('Failed to add employee');
      setShowAddEmpModal(false);
      setNewEmp({
        name: '',
        email: '',
        department: 'Engineering',
        role: '',
        status: 'Active',
        joinDate: new Date().toISOString().split('T')[0]
      });
      fetchData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleEditEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmp) return;
    try {
      const res = await fetch(`/api/employees/${selectedEmp.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(selectedEmp)
      });
      if (!res.ok) throw new Error('Failed to update employee');
      setShowEditEmpModal(false);
      setSelectedEmp(null);
      fetchData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDeleteEmployee = async (id: string) => {
    if (!confirm('Are you sure you want to delete this employee?')) return;
    try {
      const res = await fetch(`/api/employees/${id}`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error('Failed to delete employee');
      fetchData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleRequestLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/leaves', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newLeave)
      });
      if (!res.ok) throw new Error('Failed to submit leave request');
      setShowLeaveModal(false);
      setNewLeave({
        employeeId: '',
        leaveType: 'Annual',
        startDate: '',
        endDate: '',
        reason: ''
      });
      fetchData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleLeaveAction = async (id: string, status: 'Approved' | 'Rejected') => {
    try {
      const res = await fetch(`/api/leaves/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (!res.ok) throw new Error('Failed to update leave status');
      fetchData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleAttendanceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: any = { employeeId: checkInForm.employeeId };
      if (checkInForm.checkInTime) payload.checkIn = checkInForm.checkInTime;
      if (checkInForm.checkOutTime) payload.checkOut = checkInForm.checkOutTime;

      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Failed to log attendance');
      setShowCheckInModal(false);
      setCheckInForm({ employeeId: '', checkInTime: '', checkOutTime: '' });
      fetchData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Helper stats
  const totalEmployees = employees.length;
  const employeesOnLeave = employees.filter(emp => emp.status === 'On Leave').length;
  const pendingLeaves = leaves.filter(l => l.status === 'Pending').length;
  
  const todayStr = new Date().toISOString().split('T')[0];
  const todayAttendance = attendance.filter(att => att.date === todayStr);
  const activeToday = todayAttendance.filter(att => att.status === 'On Time' || att.status === 'Late').length;

  // Filtered employees
  const filteredEmployees = employees.filter(emp => {
    const matchesSearch = emp.name.toLowerCase().includes(empSearch.toLowerCase()) || 
                          emp.email.toLowerCase().includes(empSearch.toLowerCase()) ||
                          emp.role.toLowerCase().includes(empSearch.toLowerCase());
    const matchesDept = empDeptFilter === 'All' || emp.department === empDeptFilter;
    return matchesSearch && matchesDept;
  });

  const departments = ['All', 'Engineering', 'HR', 'Sales', 'Design', 'Security', 'Operations'];

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-200 flex flex-col border-r border-slate-800">
        <div className="p-6 border-b border-slate-800 flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <Building className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg text-white tracking-wide">HRMS Portal</h1>
            <p className="text-xs text-slate-400">Enterprise Dashboard</p>
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'dashboard' 
                ? 'bg-indigo-600 text-white' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
            }`}
          >
            <Activity className="h-5 w-5" />
            Dashboard Overview
          </button>

          <button
            onClick={() => setActiveTab('employees')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'employees' 
                ? 'bg-indigo-600 text-white' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
            }`}
          >
            <Users className="h-5 w-5" />
            Employee Directory
          </button>

          <button
            onClick={() => setActiveTab('leaves')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'leaves' 
                ? 'bg-indigo-600 text-white' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
            }`}
          >
            <Calendar className="h-5 w-5" />
            Leave Requests
            {pendingLeaves > 0 && (
              <span className="ml-auto bg-rose-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                {pendingLeaves}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('attendance')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'attendance' 
                ? 'bg-indigo-600 text-white' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
            }`}
          >
            <Clock className="h-5 w-5" />
            Attendance Logs
          </button>
        </nav>

        <div className="p-4 border-t border-slate-800 text-xs text-slate-500 text-center">
          HRMS Dashboard v1.0.0
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Header */}
        <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-8 shrink-0">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-semibold text-slate-800 capitalize">{activeTab}</h2>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowCheckInModal(true)}
              className="flex items-center gap-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              <Clock className="h-4 w-4" />
              Clock In/Out
            </button>
            <button
              onClick={() => setShowLeaveModal(true)}
              className="flex items-center gap-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              <Calendar className="h-4 w-4" />
              Request Leave
            </button>
            <button
              onClick={() => setShowAddEmpModal(true)}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm"
            >
              <Plus className="h-4 w-4" />
              Add Employee
            </button>
          </div>
        </header>

        {/* Content Container */}
        <div className="flex-1 p-8">
          {error && (
            <div className="mb-6 bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-lg flex items-center gap-3">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <p className="text-sm font-medium">{error}</p>
              <button onClick={fetchData} className="ml-auto text-xs bg-rose-100 hover:bg-rose-200 px-3 py-1.5 rounded-md font-semibold">
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="h-64 flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            </div>
          ) : (
            <>
              {/* DASHBOARD TAB */}
              {activeTab === 'dashboard' && (
                <div className="space-y-8">
                  {/* Stats Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-slate-500">Total Employees</p>
                        <h3 className="text-3xl font-bold text-slate-900 mt-1">{totalEmployees}</h3>
                      </div>
                      <div className="bg-indigo-50 p-3 rounded-lg text-indigo-600">
                        <Users className="h-6 w-6" />
                      </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-slate-500">Active Today</p>
                        <h3 className="text-3xl font-bold text-slate-900 mt-1">{activeToday}</h3>
                      </div>
                      <div className="bg-emerald-50 p-3 rounded-lg text-emerald-600">
                        <UserCheck className="h-6 w-6" />
                      </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-slate-500">On Leave</p>
                        <h3 className="text-3xl font-bold text-slate-900 mt-1">{employeesOnLeave}</h3>
                      </div>
                      <div className="bg-amber-50 p-3 rounded-lg text-amber-600">
                        <UserX className="h-6 w-6" />
                      </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-slate-500">Pending Leaves</p>
                        <h3 className="text-3xl font-bold text-slate-900 mt-1">{pendingLeaves}</h3>
                      </div>
                      <div className="bg-rose-50 p-3 rounded-lg text-rose-600">
                        <Calendar className="h-6 w-6" />
                      </div>
                    </div>
                  </div>

                  {/* Split Dashboard Sections */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Recent Leave Requests */}
                    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                      <div className="p-6 border-b border-slate-200 flex items-center justify-between">
                        <h4 className="font-semibold text-slate-800">Pending Leave Requests</h4>
                        <button onClick={() => setActiveTab('leaves')} className="text-xs font-semibold text-indigo-600 hover:text-indigo-700">
                          View All
                        </button>
                      </div>
                      <div className="divide-y divide-slate-100 max-h-[350px] overflow-y-auto">
                        {leaves.filter(l => l.status === 'Pending').length === 0 ? (
                          <div className="p-8 text-center text-slate-400 text-sm">
                            No pending leave requests.
                          </div>
                        ) : (
                          leaves.filter(l => l.status === 'Pending').map(leave => (
                            <div key={leave.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                              <div>
                                <p className="font-semibold text-slate-800 text-sm">{leave.employeeName}</p>
                                <p className="text-xs text-slate-500">{leave.leaveType} Leave • {leave.startDate} to {leave.endDate}</p>
                                <p className="text-xs text-slate-400 mt-1 italic">"{leave.reason}"</p>
                              </div>
                              <div className="flex gap-2">
                                <button
                                  onClick={() => handleLeaveAction(leave.id, 'Approved')}
                                  className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 rounded-md transition-colors"
                                  title="Approve"
                                >
                                  <Check className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => handleLeaveAction(leave.id, 'Rejected')}
                                  className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-md transition-colors"
                                  title="Reject"
                                >
                                  <X className="h-4 w-4" />
                                </button>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Today's Attendance Summary */}
                    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                      <div className="p-6 border-b border-slate-200 flex items-center justify-between">
                        <h4 className="font-semibold text-slate-800">Today's Attendance Logs</h4>
                        <button onClick={() => setActiveTab('attendance')} className="text-xs font-semibold text-indigo-600 hover:text-indigo-700">
                          View All
                        </button>
                      </div>
                      <div className="divide-y divide-slate-100 max-h-[350px] overflow-y-auto">
                        {todayAttendance.length === 0 ? (
                          <div className="p-8 text-center text-slate-400 text-sm">
                            No attendance logs for today yet.
                          </div>
                        ) : (
                          todayAttendance.map(log => (
                            <div key={log.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                              <div>
                                <p className="font-semibold text-slate-800 text-sm">{log.employeeName}</p>
                                <p className="text-xs text-slate-500">Checked In: {log.checkIn} {log.checkOut ? `• Checked Out: ${log.checkOut}` : ''}</p>
                              </div>
                              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                                log.status === 'On Time' ? 'bg-emerald-50 text-emerald-700' :
                                log.status === 'Late' ? 'bg-amber-50 text-amber-700' : 'bg-rose-50 text-rose-700'
                              }`}>
                                {log.status}
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* EMPLOYEES TAB */}
              {activeTab === 'employees' && (
                <div className="space-y-6">
                  {/* Filters & Search */}
                  <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                    <div className="relative w-full sm:w-72">
                      <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Search employees..."
                        value={empSearch}
                        onChange={(e) => setEmpSearch(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div className="flex gap-2 w-full sm:w-auto overflow-x-auto">
                      {departments.map(dept => (
                        <button
                          key={dept}
                          onClick={() => setEmpDeptFilter(dept)}
                          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                            empDeptFilter === dept 
                              ? 'bg-slate-900 text-white' 
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {dept}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Employees Table */}
                  <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                          <th className="p-4">Name</th>
                          <th className="p-4">Department</th>
                          <th className="p-4">Role</th>
                          <th className="p-4">Status</th>
                          <th className="p-4">Join Date</th>
                          <th className="p-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                        {filteredEmployees.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="p-8 text-center text-slate-400">
                              No employees found matching the criteria.
                            </td>
                          </tr>
                        ) : (
                          filteredEmployees.map(emp => (
                            <tr key={emp.id} className="hover:bg-slate-50 transition-colors">
                              <td className="p-4">
                                <div className="font-semibold text-slate-900">{emp.name}</div>
                                <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                                  <Mail className="h-3 w-3" /> {emp.email}
                                </div>
                              </td>
                              <td className="p-4">{emp.department}</td>
                              <td className="p-4">{emp.role}</td>
                              <td className="p-4">
                                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                                  emp.status === 'Active' ? 'bg-emerald-50 text-emerald-700' :
                                  emp.status === 'On Leave' ? 'bg-amber-50 text-amber-700' : 'bg-rose-50 text-rose-700'
                                }`}>
                                  {emp.status}
                                </span>
                              </td>
                              <td className="p-4">{emp.joinDate}</td>
                              <td className="p-4 text-right">
                                <div className="flex justify-end gap-2">
                                  <button
                                    onClick={() => {
                                      setSelectedEmp(emp);
                                      setShowEditEmpModal(true);
                                    }}
                                    className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-md transition-colors"
                                    title="Edit"
                                  >
                                    <Edit className="h-4 w-4" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteEmployee(emp.id)}
                                    className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-slate-100 rounded-md transition-colors"
                                    title="Delete"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* LEAVES TAB */}
              {activeTab === 'leaves' && (
                <div className="space-y-6">
                  <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                          <th className="p-4">Employee</th>
                          <th className="p-4">Leave Type</th>
                          <th className="p-4">Duration</th>
                          <th className="p-4">Reason</th>
                          <th className="p-4">Status</th>
                          <th className="p-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                        {leaves.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="p-8 text-center text-slate-400">
                              No leave requests found.
                            </td>
                          </tr>
                        ) : (
                          leaves.map(leave => (
                            <tr key={leave.id} className="hover:bg-slate-50 transition-colors">
                              <td className="p-4 font-semibold text-slate-900">{leave.employeeName}</td>
                              <td className="p-4">{leave.leaveType}</td>
                              <td className="p-4">
                                <div>{leave.startDate} to {leave.endDate}</div>
                                <div className="text-xs text-slate-400 mt-0.5">Requested on {leave.requestedAt}</div>
                              </td>
                              <td className="p-4 max-w-xs truncate" title={leave.reason}>{leave.reason}</td>
                              <td className="p-4">
                                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                                  leave.status === 'Approved' ? 'bg-emerald-50 text-emerald-700' :
                                  leave.status === 'Pending' ? 'bg-amber-50 text-amber-700' : 'bg-rose-50 text-rose-700'
                                }`}>
                                  {leave.status}
                                </span>
                              </td>
                              <td className="p-4 text-right">
                                {leave.status === 'Pending' && (
                                  <div className="flex justify-end gap-2">
                                    <button
                                      onClick={() => handleLeaveAction(leave.id, 'Approved')}
                                      className="flex items-center gap-1 px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-md text-xs font-semibold transition-colors"
                                    >
                                      <Check className="h-3 w-3" /> Approve
                                    </button>
                                    <button
                                      onClick={() => handleLeaveAction(leave.id, 'Rejected')}
                                      className="flex items-center gap-1 px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-md text-xs font-semibold transition-colors"
                                    >
                                      <X className="h-3 w-3" /> Reject
                                    </button>
                                  </div>
                                )}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* ATTENDANCE TAB */}
              {activeTab === 'attendance' && (
                <div className="space-y-6">
                  <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                          <th className="p-4">Employee</th>
                          <th className="p-4">Date</th>
                          <th className="p-4">Clock In</th>
                          <th className="p-4">Clock Out</th>
                          <th className="p-4">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                        {attendance.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="p-8 text-center text-slate-400">
                              No attendance logs found.
                            </td>
                          </tr>
                        ) : (
                          attendance.map(log => (
                            <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                              <td className="p-4 font-semibold text-slate-900">{log.employeeName}</td>
                              <td className="p-4">{log.date}</td>
                              <td className="p-4">{log.checkIn}</td>
                              <td className="p-4">{log.checkOut || '--:--'}</td>
                              <td className="p-4">
                                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                                  log.status === 'On Time' ? 'bg-emerald-50 text-emerald-700' :
                                  log.status === 'Late' ? 'bg-amber-50 text-amber-700' : 'bg-rose-50 text-rose-700'
                                }`}>
                                  {log.status}
                                </span>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {/* MODALS */}

      {/* Add Employee Modal */}
      {showAddEmpModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-lg">Add New Employee</h3>
              <button onClick={() => setShowAddEmpModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAddEmployee} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={newEmp.name}
                  onChange={(e) => setNewEmp({ ...newEmp, name: e.target.value })}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="e.g. John Doe"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Email Address</label>
                <input
                  type="email"
                  required
                  value={newEmp.email}
                  onChange={(e) => setNewEmp({ ...newEmp, email: e.target.value })}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="e.g. john@company.com"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Department</label>
                  <select
                    value={newEmp.department}
                    onChange={(e) => setNewEmp({ ...newEmp, department: e.target.value })}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {departments.filter(d => d !== 'All').map(dept => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Role</label>
                  <input
                    type="text"
                    required
                    value={newEmp.role}
                    onChange={(e) => setNewEmp({ ...newEmp, role: e.target.value })}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="e.g. Software Engineer"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Status</label>
                  <select
                    value={newEmp.status}
                    onChange={(e) => setNewEmp({ ...newEmp, status: e.target.value as any })}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="Active">Active</option>
                    <option value="On Leave">On Leave</option>
                    <option value="Suspended">Suspended</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Join Date</label>
                  <input
                    type="date"
                    required
                    value={newEmp.joinDate}
                    onChange={(e) => setNewEmp({ ...newEmp, joinDate: e.target.value })}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddEmpModal(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-colors shadow-sm"
                >
                  Save Employee
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Employee Modal */}
      {showEditEmpModal && selectedEmp && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-lg">Edit Employee</h3>
              <button onClick={() => setShowEditEmpModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleEditEmployee} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={selectedEmp.name}
                  onChange={(e) => setSelectedEmp({ ...selectedEmp, name: e.target.value })}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Email Address</label>
                <input
                  type="email"
                  required
                  value={selectedEmp.email}
                  onChange={(e) => setSelectedEmp({ ...selectedEmp, email: e.target.value })}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Department</label>
                  <select
                    value={selectedEmp.department}
                    onChange={(e) => setSelectedEmp({ ...selectedEmp, department: e.target.value })}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {departments.filter(d => d !== 'All').map(dept => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Role</label>
                  <input
                    type="text"
                    required
                    value={selectedEmp.role}
                    onChange={(e) => setSelectedEmp({ ...selectedEmp, role: e.target.value })}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Status</label>
                  <select
                    value={selectedEmp.status}
                    onChange={(e) => setSelectedEmp({ ...selectedEmp, status: e.target.value as any })}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="Active">Active</option>
                    <option value="On Leave">On Leave</option>
                    <option value="Suspended">Suspended</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Join Date</label>
                  <input
                    type="date"
                    required
                    value={selectedEmp.joinDate}
                    onChange={(e) => setSelectedEmp({ ...selectedEmp, joinDate: e.target.value })}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowEditEmpModal(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-colors shadow-sm"
                >
                  Update Employee
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Request Leave Modal */}
      {showLeaveModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-lg">Request Leave</h3>
              <button onClick={() => setShowLeaveModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleRequestLeave} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Select Employee</label>
                <select
                  required
                  value={newLeave.employeeId}
                  onChange={(e) => setNewLeave({ ...newLeave, employeeId: e.target.value })}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">-- Choose Employee --</option>
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id}>{emp.name} ({emp.role})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Leave Type</label>
                <select
                  value={newLeave.leaveType}
                  onChange={(e) => setNewLeave({ ...newLeave, leaveType: e.target.value as any })}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="Annual">Annual Leave</option>
                  <option value="Sick">Sick Leave</option>
                  <option value="Casual">Casual Leave</option>
                  <option value="Maternity">Maternity Leave</option>
                  <option value="Paternity">Paternity Leave</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Start Date</label>
                  <input
                    type="date"
                    required
                    value={newLeave.startDate}
                    onChange={(e) => setNewLeave({ ...newLeave, startDate: e.target.value })}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">End Date</label>
                  <input
                    type="date"
                    required
                    value={newLeave.endDate}
                    onChange={(e) => setNewLeave({ ...newLeave, endDate: e.target.value })}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Reason</label>
                <textarea
                  required
                  rows={3}
                  value={newLeave.reason}
                  onChange={(e) => setNewLeave({ ...newLeave, reason: e.target.value })}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Provide details about the leave request..."
                />
              </div>
              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowLeaveModal(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-colors shadow-sm"
                >
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Clock In/Out Modal */}
      {showCheckInModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-lg">Clock In / Out</h3>
              <button onClick={() => setShowCheckInModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAttendanceSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Select Employee</label>
                <select
                  required
                  value={checkInForm.employeeId}
                  onChange={(e) => {
                    const empId = e.target.value;
                    // Check if employee has checked in today
                    const today = new Date().toISOString().split('T')[0];
                    const existingLog = attendance.find(att => att.employeeId === empId && att.date === today);
                    
                    setCheckInForm({
                      employeeId: empId,
                      checkInTime: existingLog?.checkIn || new Date().toTimeString().split(' ')[0].substring(0, 5),
                      checkOutTime: existingLog?.checkOut || new Date().toTimeString().split(' ')[0].substring(0, 5)
                    });
                  }}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">-- Choose Employee --</option>
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id}>{emp.name} ({emp.role})</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Clock In Time</label>
                  <input
                    type="text"
                    placeholder="e.g. 09:00"
                    value={checkInForm.checkInTime}
                    onChange={(e) => setCheckInForm({ ...checkInForm, checkInTime: e.target.value })}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Clock Out Time (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. 17:00"
                    value={checkInForm.checkOutTime}
                    onChange={(e) => setCheckInForm({ ...checkInForm, checkOutTime: e.target.value })}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowCheckInModal(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-colors shadow-sm"
                >
                  Log Attendance
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
