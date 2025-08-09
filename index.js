const express = require('express');
const multer = require('multer');
const { Pool } = require('pg');
const path = require('path');
const csvParser = require('csv-parser');
const xlsx = require('xlsx');
const stream = require('stream');

const app = express();
const port = 3000;

const pool = new Pool({
  user: 'hiveuser',
  host: 'localhost',
  database: 'metastore',
  password: 'hivepw',
  port: 5433,
});

// Configuring multer for memory storage (stores file in memory as a Buffer)
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

app.use(express.static('public'));

// Function to save data to PostgreSQL
const saveDataToDB = async (tableName, data) => {
  try {
    await pool.query(`CREATE TABLE IF NOT EXISTS "${tableName}" (id SERIAL PRIMARY KEY, data JSONB)`);
    await pool.query(`INSERT INTO "${tableName}"(data) VALUES ($1)`, [data]);
  } catch (err) {
    console.error('Error saving data to database:', err.message);
    throw err;
  }
};

// Route to handle file upload
app.post('/upload', upload.single('dataset'), (req, res) => {
  const file = req.file;
  const originalFileName = path.parse(file.originalname).name; // Get the original file name without extension
  const fileExt = path.extname(file.originalname).toLowerCase();

  if (fileExt === '.csv') {
    // Handle CSV file directly from memory buffer
    const results = [];
    const bufferStream = new stream.PassThrough();
    bufferStream.end(file.buffer);
    bufferStream
      .pipe(csvParser())
      .on('data', (row) => results.push(row))
      .on('end', async () => {
        try {
          await saveDataToDB(originalFileName, JSON.stringify(results));
          res.status(200).send(`File uploaded and data saved to database as table "${originalFileName}"`);
        } catch (err) {
          res.status(500).send('Error saving data to database');
        }
      });
  } else if (fileExt === '.xlsx') {
    // Handle XLSX file directly from memory buffer
    const workbook = xlsx.read(file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const data = xlsx.utils.sheet_to_json(sheet);

    saveDataToDB(originalFileName, JSON.stringify(data))
      .then(() => {
        res.status(200).send(`File uploaded and data saved to database as table "${originalFileName}"`);
      })
      .catch((err) => {
        res.status(500).send('Error saving data to database');
      });
  } else {
    res.status(400).send('Unsupported file format. Please upload CSV or XLSX files.');
  }
});

// Route to serve the data visualization page
app.get('/visualize', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'visualize.html'));
});

// Route to fetch the list of tables
app.get('/get-tables', async (req, res) => {
  try {
    const tableResult = await pool.query(`SELECT table_name FROM information_schema.tables WHERE table_schema='public' ORDER BY table_name`);
    const tables = tableResult.rows.map(row => row.table_name);
    res.json(tables);
  } catch (err) {
    console.error('Error fetching tables from database:', err.message);
    res.status(500).send('Error fetching tables from database');
  }
});

// Route to fetch selected data from a specific table
app.get('/get-data/:tableName', async (req, res) => {
    const tableName = req.params.tableName;
    const startRow = parseInt(req.query.startRow) || 1; // Default start row is 1
    const endRow = parseInt(req.query.endRow) || 10; // Default end row is 10
    try {
        const dataResult = await pool.query(`SELECT data FROM "${tableName}" ORDER BY id DESC LIMIT 1`);
        if (dataResult.rows.length > 0) {
            const data = dataResult.rows[0].data.slice(startRow - 1, endRow); // Slice data from startRow to endRow
            res.json(data);
        } else {
            res.status(404).send('No data found');
        }
    } catch (err) {
        console.error('Error fetching data from database:', err.message);
        res.status(500).send('Error fetching data from database');
    }
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
