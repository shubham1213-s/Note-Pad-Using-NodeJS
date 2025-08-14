const express = require('express');
const path = require('path');
const fs = require('fs');
const app = express();

// Middleware setup
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.set('views', './views');
app.use(express.static(path.join(__dirname, 'public')));
app.set('view engine', 'ejs');

// Ensure files directory exists
const filesDir = path.join(__dirname, 'files');
if (!fs.existsSync(filesDir)) {
  fs.mkdirSync(filesDir);
}

// Home Route - Show All Tasks
app.get('/', (req, res) => {
  fs.readdir(filesDir, (err, filenames) => {
    if (err) {
      console.error('Failed to read files directory:', err);
      return res.render('index', { files: [] });
    }

    const tasks = filenames.map((filename) => {
      const filePath = path.join(filesDir, filename);
      let description = '';
      try {
        description = fs.readFileSync(filePath, 'utf8');
      } catch (e) {
        console.error(`Error reading file ${filename}:`, e);
      }

      return {
        title: path.basename(filename, '.txt'),
        description: description.trim(),
      };
    });

    res.render('index', { files: tasks });
  });
});

// Single Task Route
app.get('/file/:id', (req, res) => {
  const filePath = path.join(filesDir, `${req.params.id}.txt`);
  fs.readFile(filePath, 'utf8', (err, data) => {
    if (err) {
      console.error('Error reading file:', err);
      return res.status(404).send('File not found');
    }
    res.render('show', {
      fileContent: data,
      fileName: req.params.id,
    });
  });
});

// Add New Task
app.post('/add-task', (req, res) => {
  const sanitize = (str) => str.replace(/[^a-z0-9_\-]/gi, '_');
  const safeTitle = sanitize(req.body.title);
  const filePath = path.join(filesDir, `${safeTitle}.txt`);

  fs.writeFile(filePath, req.body.description, (err) => {
    if (err) {
      console.error('Error writing file:', err);
    }
    res.redirect('/');
  });
});

// Start Server
app.listen(3000, () => {
  console.log('Server is running on http://localhost:3000');
});
