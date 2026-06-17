const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
dotenv.config();

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || '*', credentials: true }));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth',       require('./src/routes/auth'));
app.use('/api/students',   require('./src/routes/students'));
app.use('/api/teachers',   require('./src/routes/teachers'));
app.use('/api/classes',    require('./src/routes/classes'));
app.use('/api/grades',     require('./src/routes/grades'));
app.use('/api/attendance', require('./src/routes/attendance'));
app.use('/api/dashboard',  require('./src/routes/dashboard'));

app.get('/', (req, res) => res.json({ message: 'EduTrack API running 🏫' }));

const basePort = parseInt(process.env.PORT, 10) || 5000;
let currentPort = basePort;

const startServer = () => {
  const server = app.listen(currentPort, () => console.log(`Server on port ${currentPort}`));

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.warn(`Port ${currentPort} is already in use. Trying port ${currentPort + 1}...`);
      currentPort += 1;
      startServer();
      return;
    }
    console.error('Server error:', error);
    process.exit(1);
  });
};

startServer();
