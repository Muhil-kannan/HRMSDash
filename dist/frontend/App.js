import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { Users, Calendar, Clock, Plus, Search, Building, Mail, Trash2, Edit, Check, X, Activity, AlertCircle, UserCheck, UserX } from 'lucide-react';
export default function App() {
    const [activeTab, setActiveTab] = useState('dashboard');
    const [employees, setEmployees] = useState([]);
    const [leaves, setLeaves] = useState([]);
    const [attendance, setAttendance] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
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
        status: 'Active',
        joinDate: new Date().toISOString().split('T')[0]
    });
    const [selectedEmp, setSelectedEmp] = useState(null);
    const [newLeave, setNewLeave] = useState({
        employeeId: '',
        leaveType: 'Annual',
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
        }
        catch (err) {
            setError(err.message || 'An error occurred while fetching data.');
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        fetchData();
    }, []);
    // Handlers
    const handleAddEmployee = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch('/api/employees', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newEmp)
            });
            if (!res.ok)
                throw new Error('Failed to add employee');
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
        }
        catch (err) {
            alert(err.message);
        }
    };
    const handleEditEmployee = async (e) => {
        e.preventDefault();
        if (!selectedEmp)
            return;
        try {
            const res = await fetch(`/api/employees/${selectedEmp.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(selectedEmp)
            });
            if (!res.ok)
                throw new Error('Failed to update employee');
            setShowEditEmpModal(false);
            setSelectedEmp(null);
            fetchData();
        }
        catch (err) {
            alert(err.message);
        }
    };
    const handleDeleteEmployee = async (id) => {
        if (!confirm('Are you sure you want to delete this employee?'))
            return;
        try {
            const res = await fetch(`/api/employees/${id}`, {
                method: 'DELETE'
            });
            if (!res.ok)
                throw new Error('Failed to delete employee');
            fetchData();
        }
        catch (err) {
            alert(err.message);
        }
    };
    const handleRequestLeave = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch('/api/leaves', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newLeave)
            });
            if (!res.ok)
                throw new Error('Failed to submit leave request');
            setShowLeaveModal(false);
            setNewLeave({
                employeeId: '',
                leaveType: 'Annual',
                startDate: '',
                endDate: '',
                reason: ''
            });
            fetchData();
        }
        catch (err) {
            alert(err.message);
        }
    };
    const handleLeaveAction = async (id, status) => {
        try {
            const res = await fetch(`/api/leaves/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status })
            });
            if (!res.ok)
                throw new Error('Failed to update leave status');
            fetchData();
        }
        catch (err) {
            alert(err.message);
        }
    };
    const handleAttendanceSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = { employeeId: checkInForm.employeeId };
            if (checkInForm.checkInTime)
                payload.checkIn = checkInForm.checkInTime;
            if (checkInForm.checkOutTime)
                payload.checkOut = checkInForm.checkOutTime;
            const res = await fetch('/api/attendance', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (!res.ok)
                throw new Error('Failed to log attendance');
            setShowCheckInModal(false);
            setCheckInForm({ employeeId: '', checkInTime: '', checkOutTime: '' });
            fetchData();
        }
        catch (err) {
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
    return (_jsxs("div", { className: "min-h-screen bg-slate-50 flex", children: [_jsxs("aside", { className: "w-64 bg-slate-900 text-slate-200 flex flex-col border-r border-slate-800", children: [_jsxs("div", { className: "p-6 border-b border-slate-800 flex items-center gap-3", children: [_jsx("div", { className: "bg-indigo-600 p-2 rounded-lg", children: _jsx(Building, { className: "h-6 w-6 text-white" }) }), _jsxs("div", { children: [_jsx("h1", { className: "font-bold text-lg text-white tracking-wide", children: "HRMS Portal" }), _jsx("p", { className: "text-xs text-slate-400", children: "Enterprise Dashboard" })] })] }), _jsxs("nav", { className: "flex-1 px-4 py-6 space-y-1", children: [_jsxs("button", { onClick: () => setActiveTab('dashboard'), className: `w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'dashboard'
                                    ? 'bg-indigo-600 text-white'
                                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'}`, children: [_jsx(Activity, { className: "h-5 w-5" }), "Dashboard Overview"] }), _jsxs("button", { onClick: () => setActiveTab('employees'), className: `w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'employees'
                                    ? 'bg-indigo-600 text-white'
                                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'}`, children: [_jsx(Users, { className: "h-5 w-5" }), "Employee Directory"] }), _jsxs("button", { onClick: () => setActiveTab('leaves'), className: `w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'leaves'
                                    ? 'bg-indigo-600 text-white'
                                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'}`, children: [_jsx(Calendar, { className: "h-5 w-5" }), "Leave Requests", pendingLeaves > 0 && (_jsx("span", { className: "ml-auto bg-rose-500 text-white text-xs font-bold px-2 py-0.5 rounded-full", children: pendingLeaves }))] }), _jsxs("button", { onClick: () => setActiveTab('attendance'), className: `w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'attendance'
                                    ? 'bg-indigo-600 text-white'
                                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'}`, children: [_jsx(Clock, { className: "h-5 w-5" }), "Attendance Logs"] })] }), _jsx("div", { className: "p-4 border-t border-slate-800 text-xs text-slate-500 text-center", children: "HRMS Dashboard v1.0.0" })] }), _jsxs("main", { className: "flex-1 flex flex-col min-w-0 overflow-y-auto", children: [_jsxs("header", { className: "bg-white border-b border-slate-200 h-16 flex items-center justify-between px-8 shrink-0", children: [_jsx("div", { className: "flex items-center gap-4", children: _jsx("h2", { className: "text-xl font-semibold text-slate-800 capitalize", children: activeTab }) }), _jsxs("div", { className: "flex items-center gap-4", children: [_jsxs("button", { onClick: () => setShowCheckInModal(true), className: "flex items-center gap-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors", children: [_jsx(Clock, { className: "h-4 w-4" }), "Clock In/Out"] }), _jsxs("button", { onClick: () => setShowLeaveModal(true), className: "flex items-center gap-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors", children: [_jsx(Calendar, { className: "h-4 w-4" }), "Request Leave"] }), _jsxs("button", { onClick: () => setShowAddEmpModal(true), className: "flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm", children: [_jsx(Plus, { className: "h-4 w-4" }), "Add Employee"] })] })] }), _jsxs("div", { className: "flex-1 p-8", children: [error && (_jsxs("div", { className: "mb-6 bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-lg flex items-center gap-3", children: [_jsx(AlertCircle, { className: "h-5 w-5 shrink-0" }), _jsx("p", { className: "text-sm font-medium", children: error }), _jsx("button", { onClick: fetchData, className: "ml-auto text-xs bg-rose-100 hover:bg-rose-200 px-3 py-1.5 rounded-md font-semibold", children: "Retry" })] })), loading ? (_jsx("div", { className: "h-64 flex items-center justify-center", children: _jsx("div", { className: "animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" }) })) : (_jsxs(_Fragment, { children: [activeTab === 'dashboard' && (_jsxs("div", { className: "space-y-8", children: [_jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6", children: [_jsxs("div", { className: "bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("p", { className: "text-sm font-medium text-slate-500", children: "Total Employees" }), _jsx("h3", { className: "text-3xl font-bold text-slate-900 mt-1", children: totalEmployees })] }), _jsx("div", { className: "bg-indigo-50 p-3 rounded-lg text-indigo-600", children: _jsx(Users, { className: "h-6 w-6" }) })] }), _jsxs("div", { className: "bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("p", { className: "text-sm font-medium text-slate-500", children: "Active Today" }), _jsx("h3", { className: "text-3xl font-bold text-slate-900 mt-1", children: activeToday })] }), _jsx("div", { className: "bg-emerald-50 p-3 rounded-lg text-emerald-600", children: _jsx(UserCheck, { className: "h-6 w-6" }) })] }), _jsxs("div", { className: "bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("p", { className: "text-sm font-medium text-slate-500", children: "On Leave" }), _jsx("h3", { className: "text-3xl font-bold text-slate-900 mt-1", children: employeesOnLeave })] }), _jsx("div", { className: "bg-amber-50 p-3 rounded-lg text-amber-600", children: _jsx(UserX, { className: "h-6 w-6" }) })] }), _jsxs("div", { className: "bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("p", { className: "text-sm font-medium text-slate-500", children: "Pending Leaves" }), _jsx("h3", { className: "text-3xl font-bold text-slate-900 mt-1", children: pendingLeaves })] }), _jsx("div", { className: "bg-rose-50 p-3 rounded-lg text-rose-600", children: _jsx(Calendar, { className: "h-6 w-6" }) })] })] }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-2 gap-8", children: [_jsxs("div", { className: "bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden", children: [_jsxs("div", { className: "p-6 border-b border-slate-200 flex items-center justify-between", children: [_jsx("h4", { className: "font-semibold text-slate-800", children: "Pending Leave Requests" }), _jsx("button", { onClick: () => setActiveTab('leaves'), className: "text-xs font-semibold text-indigo-600 hover:text-indigo-700", children: "View All" })] }), _jsx("div", { className: "divide-y divide-slate-100 max-h-[350px] overflow-y-auto", children: leaves.filter(l => l.status === 'Pending').length === 0 ? (_jsx("div", { className: "p-8 text-center text-slate-400 text-sm", children: "No pending leave requests." })) : (leaves.filter(l => l.status === 'Pending').map(leave => (_jsxs("div", { className: "p-4 flex items-center justify-between hover:bg-slate-50 transition-colors", children: [_jsxs("div", { children: [_jsx("p", { className: "font-semibold text-slate-800 text-sm", children: leave.employeeName }), _jsxs("p", { className: "text-xs text-slate-500", children: [leave.leaveType, " Leave \u2022 ", leave.startDate, " to ", leave.endDate] }), _jsxs("p", { className: "text-xs text-slate-400 mt-1 italic", children: ["\"", leave.reason, "\""] })] }), _jsxs("div", { className: "flex gap-2", children: [_jsx("button", { onClick: () => handleLeaveAction(leave.id, 'Approved'), className: "p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 rounded-md transition-colors", title: "Approve", children: _jsx(Check, { className: "h-4 w-4" }) }), _jsx("button", { onClick: () => handleLeaveAction(leave.id, 'Rejected'), className: "p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-md transition-colors", title: "Reject", children: _jsx(X, { className: "h-4 w-4" }) })] })] }, leave.id)))) })] }), _jsxs("div", { className: "bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden", children: [_jsxs("div", { className: "p-6 border-b border-slate-200 flex items-center justify-between", children: [_jsx("h4", { className: "font-semibold text-slate-800", children: "Today's Attendance Logs" }), _jsx("button", { onClick: () => setActiveTab('attendance'), className: "text-xs font-semibold text-indigo-600 hover:text-indigo-700", children: "View All" })] }), _jsx("div", { className: "divide-y divide-slate-100 max-h-[350px] overflow-y-auto", children: todayAttendance.length === 0 ? (_jsx("div", { className: "p-8 text-center text-slate-400 text-sm", children: "No attendance logs for today yet." })) : (todayAttendance.map(log => (_jsxs("div", { className: "p-4 flex items-center justify-between hover:bg-slate-50 transition-colors", children: [_jsxs("div", { children: [_jsx("p", { className: "font-semibold text-slate-800 text-sm", children: log.employeeName }), _jsxs("p", { className: "text-xs text-slate-500", children: ["Checked In: ", log.checkIn, " ", log.checkOut ? `• Checked Out: ${log.checkOut}` : ''] })] }), _jsx("span", { className: `text-xs font-semibold px-2.5 py-1 rounded-full ${log.status === 'On Time' ? 'bg-emerald-50 text-emerald-700' :
                                                                                log.status === 'Late' ? 'bg-amber-50 text-amber-700' : 'bg-rose-50 text-rose-700'}`, children: log.status })] }, log.id)))) })] })] })] })), activeTab === 'employees' && (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "flex flex-col sm:flex-row gap-4 justify-between items-center bg-white p-4 rounded-xl border border-slate-200 shadow-sm", children: [_jsxs("div", { className: "relative w-full sm:w-72", children: [_jsx(Search, { className: "absolute left-3 top-2.5 h-4 w-4 text-slate-400" }), _jsx("input", { type: "text", placeholder: "Search employees...", value: empSearch, onChange: (e) => setEmpSearch(e.target.value), className: "w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" })] }), _jsx("div", { className: "flex gap-2 w-full sm:w-auto overflow-x-auto", children: departments.map(dept => (_jsx("button", { onClick: () => setEmpDeptFilter(dept), className: `px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${empDeptFilter === dept
                                                                ? 'bg-slate-900 text-white'
                                                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`, children: dept }, dept))) })] }), _jsx("div", { className: "bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden", children: _jsxs("table", { className: "w-full text-left border-collapse", children: [_jsx("thead", { children: _jsxs("tr", { className: "bg-slate-50 border-b border-slate-200 text-slate-500 text-xs font-semibold uppercase tracking-wider", children: [_jsx("th", { className: "p-4", children: "Name" }), _jsx("th", { className: "p-4", children: "Department" }), _jsx("th", { className: "p-4", children: "Role" }), _jsx("th", { className: "p-4", children: "Status" }), _jsx("th", { className: "p-4", children: "Join Date" }), _jsx("th", { className: "p-4 text-right", children: "Actions" })] }) }), _jsx("tbody", { className: "divide-y divide-slate-100 text-sm text-slate-700", children: filteredEmployees.length === 0 ? (_jsx("tr", { children: _jsx("td", { colSpan: 6, className: "p-8 text-center text-slate-400", children: "No employees found matching the criteria." }) })) : (filteredEmployees.map(emp => (_jsxs("tr", { className: "hover:bg-slate-50 transition-colors", children: [_jsxs("td", { className: "p-4", children: [_jsx("div", { className: "font-semibold text-slate-900", children: emp.name }), _jsxs("div", { className: "text-xs text-slate-500 flex items-center gap-1 mt-0.5", children: [_jsx(Mail, { className: "h-3 w-3" }), " ", emp.email] })] }), _jsx("td", { className: "p-4", children: emp.department }), _jsx("td", { className: "p-4", children: emp.role }), _jsx("td", { className: "p-4", children: _jsx("span", { className: `text-xs font-semibold px-2.5 py-1 rounded-full ${emp.status === 'Active' ? 'bg-emerald-50 text-emerald-700' :
                                                                                emp.status === 'On Leave' ? 'bg-amber-50 text-amber-700' : 'bg-rose-50 text-rose-700'}`, children: emp.status }) }), _jsx("td", { className: "p-4", children: emp.joinDate }), _jsx("td", { className: "p-4 text-right", children: _jsxs("div", { className: "flex justify-end gap-2", children: [_jsx("button", { onClick: () => {
                                                                                        setSelectedEmp(emp);
                                                                                        setShowEditEmpModal(true);
                                                                                    }, className: "p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-md transition-colors", title: "Edit", children: _jsx(Edit, { className: "h-4 w-4" }) }), _jsx("button", { onClick: () => handleDeleteEmployee(emp.id), className: "p-1.5 text-slate-500 hover:text-rose-600 hover:bg-slate-100 rounded-md transition-colors", title: "Delete", children: _jsx(Trash2, { className: "h-4 w-4" }) })] }) })] }, emp.id)))) })] }) })] })), activeTab === 'leaves' && (_jsx("div", { className: "space-y-6", children: _jsx("div", { className: "bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden", children: _jsxs("table", { className: "w-full text-left border-collapse", children: [_jsx("thead", { children: _jsxs("tr", { className: "bg-slate-50 border-b border-slate-200 text-slate-500 text-xs font-semibold uppercase tracking-wider", children: [_jsx("th", { className: "p-4", children: "Employee" }), _jsx("th", { className: "p-4", children: "Leave Type" }), _jsx("th", { className: "p-4", children: "Duration" }), _jsx("th", { className: "p-4", children: "Reason" }), _jsx("th", { className: "p-4", children: "Status" }), _jsx("th", { className: "p-4 text-right", children: "Actions" })] }) }), _jsx("tbody", { className: "divide-y divide-slate-100 text-sm text-slate-700", children: leaves.length === 0 ? (_jsx("tr", { children: _jsx("td", { colSpan: 6, className: "p-8 text-center text-slate-400", children: "No leave requests found." }) })) : (leaves.map(leave => (_jsxs("tr", { className: "hover:bg-slate-50 transition-colors", children: [_jsx("td", { className: "p-4 font-semibold text-slate-900", children: leave.employeeName }), _jsx("td", { className: "p-4", children: leave.leaveType }), _jsxs("td", { className: "p-4", children: [_jsxs("div", { children: [leave.startDate, " to ", leave.endDate] }), _jsxs("div", { className: "text-xs text-slate-400 mt-0.5", children: ["Requested on ", leave.requestedAt] })] }), _jsx("td", { className: "p-4 max-w-xs truncate", title: leave.reason, children: leave.reason }), _jsx("td", { className: "p-4", children: _jsx("span", { className: `text-xs font-semibold px-2.5 py-1 rounded-full ${leave.status === 'Approved' ? 'bg-emerald-50 text-emerald-700' :
                                                                            leave.status === 'Pending' ? 'bg-amber-50 text-amber-700' : 'bg-rose-50 text-rose-700'}`, children: leave.status }) }), _jsx("td", { className: "p-4 text-right", children: leave.status === 'Pending' && (_jsxs("div", { className: "flex justify-end gap-2", children: [_jsxs("button", { onClick: () => handleLeaveAction(leave.id, 'Approved'), className: "flex items-center gap-1 px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-md text-xs font-semibold transition-colors", children: [_jsx(Check, { className: "h-3 w-3" }), " Approve"] }), _jsxs("button", { onClick: () => handleLeaveAction(leave.id, 'Rejected'), className: "flex items-center gap-1 px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-md text-xs font-semibold transition-colors", children: [_jsx(X, { className: "h-3 w-3" }), " Reject"] })] })) })] }, leave.id)))) })] }) }) })), activeTab === 'attendance' && (_jsx("div", { className: "space-y-6", children: _jsx("div", { className: "bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden", children: _jsxs("table", { className: "w-full text-left border-collapse", children: [_jsx("thead", { children: _jsxs("tr", { className: "bg-slate-50 border-b border-slate-200 text-slate-500 text-xs font-semibold uppercase tracking-wider", children: [_jsx("th", { className: "p-4", children: "Employee" }), _jsx("th", { className: "p-4", children: "Date" }), _jsx("th", { className: "p-4", children: "Clock In" }), _jsx("th", { className: "p-4", children: "Clock Out" }), _jsx("th", { className: "p-4", children: "Status" })] }) }), _jsx("tbody", { className: "divide-y divide-slate-100 text-sm text-slate-700", children: attendance.length === 0 ? (_jsx("tr", { children: _jsx("td", { colSpan: 5, className: "p-8 text-center text-slate-400", children: "No attendance logs found." }) })) : (attendance.map(log => (_jsxs("tr", { className: "hover:bg-slate-50 transition-colors", children: [_jsx("td", { className: "p-4 font-semibold text-slate-900", children: log.employeeName }), _jsx("td", { className: "p-4", children: log.date }), _jsx("td", { className: "p-4", children: log.checkIn }), _jsx("td", { className: "p-4", children: log.checkOut || '--:--' }), _jsx("td", { className: "p-4", children: _jsx("span", { className: `text-xs font-semibold px-2.5 py-1 rounded-full ${log.status === 'On Time' ? 'bg-emerald-50 text-emerald-700' :
                                                                            log.status === 'Late' ? 'bg-amber-50 text-amber-700' : 'bg-rose-50 text-rose-700'}`, children: log.status }) })] }, log.id)))) })] }) }) }))] }))] })] }), showAddEmpModal && (_jsx("div", { className: "fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50", children: _jsxs("div", { className: "bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden", children: [_jsxs("div", { className: "p-6 border-b border-slate-100 flex items-center justify-between", children: [_jsx("h3", { className: "font-bold text-slate-800 text-lg", children: "Add New Employee" }), _jsx("button", { onClick: () => setShowAddEmpModal(false), className: "text-slate-400 hover:text-slate-600", children: _jsx(X, { className: "h-5 w-5" }) })] }), _jsxs("form", { onSubmit: handleAddEmployee, className: "p-6 space-y-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5", children: "Full Name" }), _jsx("input", { type: "text", required: true, value: newEmp.name, onChange: (e) => setNewEmp({ ...newEmp, name: e.target.value }), className: "w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500", placeholder: "e.g. John Doe" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5", children: "Email Address" }), _jsx("input", { type: "email", required: true, value: newEmp.email, onChange: (e) => setNewEmp({ ...newEmp, email: e.target.value }), className: "w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500", placeholder: "e.g. john@company.com" })] }), _jsxs("div", { className: "grid grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5", children: "Department" }), _jsx("select", { value: newEmp.department, onChange: (e) => setNewEmp({ ...newEmp, department: e.target.value }), className: "w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500", children: departments.filter(d => d !== 'All').map(dept => (_jsx("option", { value: dept, children: dept }, dept))) })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5", children: "Role" }), _jsx("input", { type: "text", required: true, value: newEmp.role, onChange: (e) => setNewEmp({ ...newEmp, role: e.target.value }), className: "w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500", placeholder: "e.g. Software Engineer" })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5", children: "Status" }), _jsxs("select", { value: newEmp.status, onChange: (e) => setNewEmp({ ...newEmp, status: e.target.value }), className: "w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500", children: [_jsx("option", { value: "Active", children: "Active" }), _jsx("option", { value: "On Leave", children: "On Leave" }), _jsx("option", { value: "Suspended", children: "Suspended" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5", children: "Join Date" }), _jsx("input", { type: "date", required: true, value: newEmp.joinDate, onChange: (e) => setNewEmp({ ...newEmp, joinDate: e.target.value }), className: "w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" })] })] }), _jsxs("div", { className: "pt-4 border-t border-slate-100 flex justify-end gap-3", children: [_jsx("button", { type: "button", onClick: () => setShowAddEmpModal(false), className: "px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors", children: "Cancel" }), _jsx("button", { type: "submit", className: "px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-colors shadow-sm", children: "Save Employee" })] })] })] }) })), showEditEmpModal && selectedEmp && (_jsx("div", { className: "fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50", children: _jsxs("div", { className: "bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden", children: [_jsxs("div", { className: "p-6 border-b border-slate-100 flex items-center justify-between", children: [_jsx("h3", { className: "font-bold text-slate-800 text-lg", children: "Edit Employee" }), _jsx("button", { onClick: () => setShowEditEmpModal(false), className: "text-slate-400 hover:text-slate-600", children: _jsx(X, { className: "h-5 w-5" }) })] }), _jsxs("form", { onSubmit: handleEditEmployee, className: "p-6 space-y-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5", children: "Full Name" }), _jsx("input", { type: "text", required: true, value: selectedEmp.name, onChange: (e) => setSelectedEmp({ ...selectedEmp, name: e.target.value }), className: "w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5", children: "Email Address" }), _jsx("input", { type: "email", required: true, value: selectedEmp.email, onChange: (e) => setSelectedEmp({ ...selectedEmp, email: e.target.value }), className: "w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" })] }), _jsxs("div", { className: "grid grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5", children: "Department" }), _jsx("select", { value: selectedEmp.department, onChange: (e) => setSelectedEmp({ ...selectedEmp, department: e.target.value }), className: "w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500", children: departments.filter(d => d !== 'All').map(dept => (_jsx("option", { value: dept, children: dept }, dept))) })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5", children: "Role" }), _jsx("input", { type: "text", required: true, value: selectedEmp.role, onChange: (e) => setSelectedEmp({ ...selectedEmp, role: e.target.value }), className: "w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5", children: "Status" }), _jsxs("select", { value: selectedEmp.status, onChange: (e) => setSelectedEmp({ ...selectedEmp, status: e.target.value }), className: "w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500", children: [_jsx("option", { value: "Active", children: "Active" }), _jsx("option", { value: "On Leave", children: "On Leave" }), _jsx("option", { value: "Suspended", children: "Suspended" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5", children: "Join Date" }), _jsx("input", { type: "date", required: true, value: selectedEmp.joinDate, onChange: (e) => setSelectedEmp({ ...selectedEmp, joinDate: e.target.value }), className: "w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" })] })] }), _jsxs("div", { className: "pt-4 border-t border-slate-100 flex justify-end gap-3", children: [_jsx("button", { type: "button", onClick: () => setShowEditEmpModal(false), className: "px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors", children: "Cancel" }), _jsx("button", { type: "submit", className: "px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-colors shadow-sm", children: "Update Employee" })] })] })] }) })), showLeaveModal && (_jsx("div", { className: "fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50", children: _jsxs("div", { className: "bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden", children: [_jsxs("div", { className: "p-6 border-b border-slate-100 flex items-center justify-between", children: [_jsx("h3", { className: "font-bold text-slate-800 text-lg", children: "Request Leave" }), _jsx("button", { onClick: () => setShowLeaveModal(false), className: "text-slate-400 hover:text-slate-600", children: _jsx(X, { className: "h-5 w-5" }) })] }), _jsxs("form", { onSubmit: handleRequestLeave, className: "p-6 space-y-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5", children: "Select Employee" }), _jsxs("select", { required: true, value: newLeave.employeeId, onChange: (e) => setNewLeave({ ...newLeave, employeeId: e.target.value }), className: "w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500", children: [_jsx("option", { value: "", children: "-- Choose Employee --" }), employees.map(emp => (_jsxs("option", { value: emp.id, children: [emp.name, " (", emp.role, ")"] }, emp.id)))] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5", children: "Leave Type" }), _jsxs("select", { value: newLeave.leaveType, onChange: (e) => setNewLeave({ ...newLeave, leaveType: e.target.value }), className: "w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500", children: [_jsx("option", { value: "Annual", children: "Annual Leave" }), _jsx("option", { value: "Sick", children: "Sick Leave" }), _jsx("option", { value: "Casual", children: "Casual Leave" }), _jsx("option", { value: "Maternity", children: "Maternity Leave" }), _jsx("option", { value: "Paternity", children: "Paternity Leave" })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5", children: "Start Date" }), _jsx("input", { type: "date", required: true, value: newLeave.startDate, onChange: (e) => setNewLeave({ ...newLeave, startDate: e.target.value }), className: "w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5", children: "End Date" }), _jsx("input", { type: "date", required: true, value: newLeave.endDate, onChange: (e) => setNewLeave({ ...newLeave, endDate: e.target.value }), className: "w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5", children: "Reason" }), _jsx("textarea", { required: true, rows: 3, value: newLeave.reason, onChange: (e) => setNewLeave({ ...newLeave, reason: e.target.value }), className: "w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500", placeholder: "Provide details about the leave request..." })] }), _jsxs("div", { className: "pt-4 border-t border-slate-100 flex justify-end gap-3", children: [_jsx("button", { type: "button", onClick: () => setShowLeaveModal(false), className: "px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors", children: "Cancel" }), _jsx("button", { type: "submit", className: "px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-colors shadow-sm", children: "Submit Request" })] })] })] }) })), showCheckInModal && (_jsx("div", { className: "fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50", children: _jsxs("div", { className: "bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden", children: [_jsxs("div", { className: "p-6 border-b border-slate-100 flex items-center justify-between", children: [_jsx("h3", { className: "font-bold text-slate-800 text-lg", children: "Clock In / Out" }), _jsx("button", { onClick: () => setShowCheckInModal(false), className: "text-slate-400 hover:text-slate-600", children: _jsx(X, { className: "h-5 w-5" }) })] }), _jsxs("form", { onSubmit: handleAttendanceSubmit, className: "p-6 space-y-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5", children: "Select Employee" }), _jsxs("select", { required: true, value: checkInForm.employeeId, onChange: (e) => {
                                                const empId = e.target.value;
                                                // Check if employee has checked in today
                                                const today = new Date().toISOString().split('T')[0];
                                                const existingLog = attendance.find(att => att.employeeId === empId && att.date === today);
                                                setCheckInForm({
                                                    employeeId: empId,
                                                    checkInTime: existingLog?.checkIn || new Date().toTimeString().split(' ')[0].substring(0, 5),
                                                    checkOutTime: existingLog?.checkOut || new Date().toTimeString().split(' ')[0].substring(0, 5)
                                                });
                                            }, className: "w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500", children: [_jsx("option", { value: "", children: "-- Choose Employee --" }), employees.map(emp => (_jsxs("option", { value: emp.id, children: [emp.name, " (", emp.role, ")"] }, emp.id)))] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5", children: "Clock In Time" }), _jsx("input", { type: "text", placeholder: "e.g. 09:00", value: checkInForm.checkInTime, onChange: (e) => setCheckInForm({ ...checkInForm, checkInTime: e.target.value }), className: "w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5", children: "Clock Out Time (Optional)" }), _jsx("input", { type: "text", placeholder: "e.g. 17:00", value: checkInForm.checkOutTime, onChange: (e) => setCheckInForm({ ...checkInForm, checkOutTime: e.target.value }), className: "w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" })] })] }), _jsxs("div", { className: "pt-4 border-t border-slate-100 flex justify-end gap-3", children: [_jsx("button", { type: "button", onClick: () => setShowCheckInModal(false), className: "px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors", children: "Cancel" }), _jsx("button", { type: "submit", className: "px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-colors shadow-sm", children: "Log Attendance" })] })] })] }) }))] }));
}
//# sourceMappingURL=App.js.map