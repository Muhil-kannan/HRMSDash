import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Middleware
app.use(cors());
app.use(helmet({
  contentSecurityPolicy: false, // Disable CSP to allow easy development and loading of assets
}));
app.use(express.json());

// Logger
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// Database path
const DB_PATH = path.join(__dirname, 'data.json');

// Types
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

interface DB {
  employees: Employee[];
  leaves: LeaveRequest[];
  attendance: AttendanceLog[];
}

// Initial Mock Data
const INITIAL_DATA: DB = {
  employees: [
    { id: 'emp-1', name: 'Alice Johnson', email: 'alice@company.com', department: 'Engineering', role: 'Senior Software Engineer', status: 'Active', joinDate: '2022-03-15' },
    { id: 'emp-2', name: 'Bob Smith', email: 'bob@company.com', department: 'HR', role: 'HR Manager', status: 'Active', joinDate: '2021-06-01' },
    { id: 'emp-3', name: 'Charlie Brown', email: 'charlie@company.com', department: 'Sales', role: 'Sales Executive', status: 'On Leave', joinDate: '2023-01-10' },
    { id: 'emp-4', name: 'Diana Prince', email: 'diana@company.com', department: 'Design', role: 'Lead Product Designer', status: 'Active', joinDate: '2022-11-20' },
    { id: 'emp-5', name: 'Ethan Hunt', email: 'ethan@company.com', department: 'Security', role: 'Security Specialist', status: 'Active', joinDate: '2020-05-12' },
    { id: 'emp-6', name: 'Fiona Gallagher', email: 'fiona@company.com', department: 'Operations', role: 'Operations Manager', status: 'Active', joinDate: '2023-08-01' }
  ],
  leaves: [
    { id: 'leave-1', employeeId: 'emp-3', employeeName: 'Charlie Brown', leaveType: 'Annual', startDate: '2026-06-01', endDate: '2026-06-05', reason: 'Family vacation', status: 'Pending', requestedAt: '2026-05-28' },
    { id: 'leave-2', employeeId: 'emp-1', employeeName: 'Alice Johnson', leaveType: 'Sick', startDate: '2026-05-20', endDate: '2026-05-21', reason: 'Dental surgery and recovery', status: 'Approved', requestedAt: '2026-05-19' },
    { id: 'leave-3', employeeId: 'emp-4', employeeName: 'Diana Prince', leaveType: 'Casual', startDate: '2026-05-25', endDate: '2026-05-25', reason: 'Personal urgent matter', status: 'Rejected', requestedAt: '2026-05-24' }
  ],
  attendance: [
    { id: 'att-1', employeeId: 'emp-1', employeeName: 'Alice Johnson', date: '2026-05-28', checkIn: '08:55', checkOut: '17:05', status: 'On Time' },
    { id: 'att-2', employeeId: 'emp-2', employeeName: 'Bob Smith', date: '2026-05-28', checkIn: '09:15', checkOut: '17:00', status: 'Late' },
    { id: 'att-3', employeeId: 'emp-4', employeeName: 'Diana Prince', date: '2026-05-28', checkIn: '08:45', checkOut: '17:15', status: 'On Time' },
    { id: 'att-4', employeeId: 'emp-5', employeeName: 'Ethan Hunt', date: '2026-05-28', checkIn: '08:30', checkOut: '18:00', status: 'On Time' },
    { id: 'att-5', employeeId: 'emp-6', employeeName: 'Fiona Gallagher', date: '2026-05-28', checkIn: '09:02', checkOut: '17:00', status: 'On Time' }
  ]
};

// Load database
function loadDB(): DB {
  try {
    if (fs.existsSync(DB_PATH)) {
      const data = fs.readFileSync(DB_PATH, 'utf-8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error reading database file, using mock data:', error);
  }
  // Save initial mock data if file doesn't exist
  saveDB(INITIAL_DATA);
  return INITIAL_DATA;
}

// Save database
function saveDB(data: DB) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error writing database file:', error);
  }
}

// API Routes

// Health Check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', timestamp: new Date().toISOString() });
});

// GET /api/employees
app.get('/api/employees', (req, res) => {
  const db = loadDB();
  res.json(db.employees);
});

// POST /api/employees
app.post('/api/employees', (req, res) => {
  const { name, email, department, role, status, joinDate } = req.body;
  
  if (!name || !email || !department || !role || !status || !joinDate) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const db = loadDB();
  const newEmployee: Employee = {
    id: `emp-${Date.now()}`,
    name,
    email,
    department,
    role,
    status,
    joinDate
  };

  db.employees.push(newEmployee);
  saveDB(db);

  res.status(201).json(newEmployee);
});

// PUT /api/employees/:id
app.put('/api/employees/:id', (req, res) => {
  const { id } = req.params;
  const { name, email, department, role, status, joinDate } = req.body;

  const db = loadDB();
  const index = db.employees.findIndex(emp => emp.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Employee not found' });
  }

  db.employees[index] = {
    ...db.employees[index],
    name: name ?? db.employees[index].name,
    email: email ?? db.employees[index].email,
    department: department ?? db.employees[index].department,
    role: role ?? db.employees[index].role,
    status: status ?? db.employees[index].status,
    joinDate: joinDate ?? db.employees[index].joinDate
  };

  saveDB(db);
  res.json(db.employees[index]);
});

// DELETE /api/employees/:id
app.delete('/api/employees/:id', (req, res) => {
  const { id } = req.params;

  const db = loadDB();
  const initialLength = db.employees.length;
  db.employees = db.employees.filter(emp => emp.id !== id);

  if (db.employees.length === initialLength) {
    return res.status(404).json({ error: 'Employee not found' });
  }

  saveDB(db);
  res.status(204).send();
});

// GET /api/leaves
app.get('/api/leaves', (req, res) => {
  const db = loadDB();
  res.json(db.leaves);
});

// POST /api/leaves
app.post('/api/leaves', (req, res) => {
  const { employeeId, leaveType, startDate, endDate, reason } = req.body;

  if (!employeeId || !leaveType || !startDate || !endDate || !reason) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const db = loadDB();
  const employee = db.employees.find(emp => emp.id === employeeId);

  if (!employee) {
    return res.status(404).json({ error: 'Employee not found' });
  }

  const newLeave: LeaveRequest = {
    id: `leave-${Date.now()}`,
    employeeId,
    employeeName: employee.name,
    leaveType,
    startDate,
    endDate,
    reason,
    status: 'Pending',
    requestedAt: new Date().toISOString().split('T')[0]
  };

  db.leaves.push(newLeave);
  saveDB(db);

  res.status(201).json(newLeave);
});

// PUT /api/leaves/:id
app.put('/api/leaves/:id', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!status || !['Pending', 'Approved', 'Rejected'].includes(status)) {
    return res.status(400).json({ error: 'Invalid or missing status' });
  }

  const db = loadDB();
  const index = db.leaves.findIndex(leave => leave.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Leave request not found' });
  }

  db.leaves[index].status = status;

  // If approved, update employee status to 'On Leave'
  if (status === 'Approved') {
    const empIndex = db.employees.findIndex(emp => emp.id === db.leaves[index].employeeId);
    if (empIndex !== -1) {
      db.employees[empIndex].status = 'On Leave';
    }
  } else if (status === 'Rejected' || status === 'Pending') {
    // Revert status back to Active if it was approved previously
    const empIndex = db.employees.findIndex(emp => emp.id === db.leaves[index].employeeId);
    if (empIndex !== -1) {
      db.employees[empIndex].status = 'Active';
    }
  }

  saveDB(db);
  res.json(db.leaves[index]);
});

// GET /api/attendance
app.get('/api/attendance', (req, res) => {
  const db = loadDB();
  res.json(db.attendance);
});

// POST /api/attendance
app.post('/api/attendance', (req, res) => {
  const { employeeId, checkIn, checkOut } = req.body;

  if (!employeeId) {
    return res.status(400).json({ error: 'Employee ID is required' });
  }

  const db = loadDB();
  const employee = db.employees.find(emp => emp.id === employeeId);

  if (!employee) {
    return res.status(404).json({ error: 'Employee not found' });
  }

  const today = new Date().toISOString().split('T')[0];
  const existingLogIndex = db.attendance.findIndex(att => att.employeeId === employeeId && att.date === today);

  if (existingLogIndex !== -1) {
    // Update existing log (e.g. Check-out)
    if (checkOut) {
      db.attendance[existingLogIndex].checkOut = checkOut;
    }
    if (checkIn) {
      db.attendance[existingLogIndex].checkIn = checkIn;
    }
    saveDB(db);
    return res.json(db.attendance[existingLogIndex]);
  } else {
    // Create new log (Check-in)
    const checkInTime = checkIn || new Date().toTimeString().split(' ')[0].substring(0, 5);
    
    // Determine status based on check-in time (e.g., late after 09:00)
    const [hours, minutes] = checkInTime.split(':').map(Number);
    const status = (hours > 9 || (hours === 9 && minutes > 0)) ? 'Late' : 'On Time';

    const newLog: AttendanceLog = {
      id: `att-${Date.now()}`,
      employeeId,
      employeeName: employee.name,
      date: today,
      checkIn: checkInTime,
      checkOut,
      status
    };

    db.attendance.push(newLog);
    saveDB(db);
    return res.status(201).json(newLog);
  }
});

// Serve Frontend Static Files in production
const publicPath = path.join(__dirname, 'public');
if (fs.existsSync(publicPath)) {
  app.use(express.static(publicPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(publicPath, 'index.html'));
  });
}

export { app };
