const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const dataDir = path.join(__dirname, 'data');
const uploadsDir = path.join(__dirname, 'uploads');
const dbFile = path.join(dataDir, 'db.json');
fs.mkdirSync(dataDir, { recursive: true });
fs.mkdirSync(uploadsDir, { recursive: true });

const hospitals = [
  { id: 'h1', name: 'City General Hospital', city: 'Karachi', specialty: 'Multi-specialty', doctors: 42, color: '#276EF1' },
  { id: 'h2', name: 'Aga Care Medical Centre', city: 'Lahore', specialty: 'Cardiology & Internal Medicine', doctors: 28, color: '#0A7B83' },
  { id: 'h3', name: 'Noor Women & Children Hospital', city: 'Islamabad', specialty: 'Women & Children', doctors: 35, color: '#B45384' }
];
const doctors = [
  { id: 'd1', hospitalId: 'h1', name: 'Dr. Ayesha Khan', specialty: 'General Medicine', days: ['Monday', 'Wednesday', 'Friday'] },
  { id: 'd2', hospitalId: 'h1', name: 'Dr. Hamza Ali', specialty: 'Orthopedics', days: ['Tuesday', 'Thursday'] },
  { id: 'd3', hospitalId: 'h2', name: 'Dr. Sara Ahmed', specialty: 'Cardiology', days: ['Monday', 'Tuesday', 'Thursday'] },
  { id: 'd4', hospitalId: 'h3', name: 'Dr. Hina Raza', specialty: 'Pediatrics', days: ['Monday', 'Wednesday', 'Saturday'] }
];
function readDb() {
  if (!fs.existsSync(dbFile)) return { patients: [], appointments: [], reports: [] };
  return JSON.parse(fs.readFileSync(dbFile, 'utf8'));
}
function saveDb(db) { fs.writeFileSync(dbFile, JSON.stringify(db, null, 2)); }

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(uploadsDir));
const upload = multer({ dest: uploadsDir, limits: { fileSize: 8 * 1024 * 1024 } });

app.get('/api/hospitals', (req, res) => res.json(hospitals));
app.get('/api/doctors', (req, res) => res.json(doctors.filter(d => !req.query.hospitalId || d.hospitalId === req.query.hospitalId)));
app.post('/api/register', (req, res) => {
  const { fullName, email, phone, dob, hospitalId } = req.body;
  if (!fullName || !email || !phone || !dob || !hospitalId) return res.status(400).json({ error: 'Please complete all required fields.' });
  const db = readDb();
  let patient = db.patients.find(p => p.email.toLowerCase() === email.toLowerCase());
  if (patient) Object.assign(patient, { fullName, phone, dob, hospitalId });
  else { patient = { id: `p${Date.now()}`, fullName, email, phone, dob, hospitalId, createdAt: new Date().toISOString() }; db.patients.push(patient); }
  saveDb(db); res.status(201).json(patient);
});
app.post('/api/appointments', (req, res) => {
  const { patientId, hospitalId, doctorId, date, time, reason } = req.body;
  if (!patientId || !hospitalId || !doctorId || !date || !time) return res.status(400).json({ error: 'Select a doctor, date, and time.' });
  const db = readDb();
  const appointment = { id: `a${Date.now()}`, patientId, hospitalId, doctorId, date, time, reason: reason || '', status: 'Confirmed', createdAt: new Date().toISOString() };
  db.appointments.push(appointment); saveDb(db); res.status(201).json(appointment);
});
app.get('/api/dashboard/:patientId', (req, res) => {
  const db = readDb(); const patient = db.patients.find(p => p.id === req.params.patientId);
  if (!patient) return res.status(404).json({ error: 'Patient not found' });
  res.json({ patient, hospital: hospitals.find(h => h.id === patient.hospitalId), appointments: db.appointments.filter(a => a.patientId === patient.id), reports: db.reports.filter(r => r.patientId === patient.id), doctors, hospitals });
});
app.post('/api/reports', upload.single('report'), (req, res) => {
  if (!req.file || !req.body.patientId) return res.status(400).json({ error: 'Choose a report to upload.' });
  const db = readDb(); const report = { id: `r${Date.now()}`, patientId: req.body.patientId, title: req.body.title || req.file.originalname, originalName: req.file.originalname, file: req.file.filename, uploadedAt: new Date().toISOString() };
  db.reports.push(report); saveDb(db); res.status(201).json(report);
});
app.listen(PORT, () => console.log(`CareLink is running at http://localhost:${PORT}`));
