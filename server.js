const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 8080;
const CSV_FILE_PATH = path.join(__dirname, 'messages.csv');

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (frontend)
app.use(express.static(__dirname));

// Ensure CSV file exists and has headers
function initializeCSV() {
  if (!fs.existsSync(CSV_FILE_PATH)) {
    const headers = 'Date,Time,Name,Email,Phone,Service,Message\n';
    fs.writeFileSync(CSV_FILE_PATH, headers, 'utf8');
    console.log('Created new messages.csv file with headers.');
  }
}
initializeCSV();

// Helper to escape CSV values
function escapeCSV(val) {
  if (val === null || val === undefined) {
    return '""';
  }
  let str = String(val);
  // Double quote any existing double quotes
  str = str.replace(/"/g, '""');
  // Wrap in double quotes
  return `"${str}"`;
}

// Contact API Endpoint
app.post('/api/contact', (req, res) => {
  try {
    const { name, email, phone, service, message } = req.body;

    // Validation
    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and message are required fields.'
      });
    }

    // Get current Date and Time
    const now = new Date();
    
    // Format Date: DD/MM/YYYY
    const day = String(now.getDate()).padStart(2, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = now.getFullYear();
    const dateStr = `${day}/${month}/${year}`;

    // Format Time: HH:MM:SS (24h format)
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    const timeStr = `${hours}:${minutes}:${seconds}`;

    // Prepare CSV row
    const row = [
      escapeCSV(dateStr),
      escapeCSV(timeStr),
      escapeCSV(name),
      escapeCSV(email),
      escapeCSV(phone),
      escapeCSV(service),
      escapeCSV(message)
    ].join(',') + '\n';

    // Append row to messages.csv
    fs.appendFileSync(CSV_FILE_PATH, row, 'utf8');
    console.log(`Saved new message from ${name} at ${dateStr} ${timeStr}`);

    // Synchronize to Excel files in real-time
    const { exec } = require('child_process');
    exec('python3 sync_excel.py', { cwd: __dirname }, (error, stdout, stderr) => {
      if (error) {
        console.error(`Error running sync_excel.py: ${error.message}`);
        return;
      }
      if (stderr) {
        console.error(`sync_excel.py stderr: ${stderr}`);
      }
      console.log(`sync_excel.py stdout: ${stdout.trim()}`);
    });

    return res.status(200).json({
      success: true,
      message: 'Your message was successfully received and saved to the Excel sheet.'
    });

  } catch (error) {
    console.error('Error handling contact form submission:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error. Failed to save the message.'
    });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`==================================================`);
  console.log(`ToneAndTrace Portfolio Server running on Port ${PORT}`);
  console.log(`Local Access: http://localhost:${PORT}`);
  console.log(`Saving contact leads to: ${CSV_FILE_PATH}`);
  console.log(`==================================================`);
});
