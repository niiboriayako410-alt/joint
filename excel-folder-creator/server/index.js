const express = require('express');
const multer = require('multer');
const xlsx = require('xlsx');
const archiver = require('archiver');
const path = require('path');
const fs = require('fs');
const cors = require('cors');

const app = express();
const port = 3001;

app.use(cors());
app.use(express.json());

const upload = multer({
  dest: 'uploads/',
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel'
    ];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('只允许上传 Excel 文件'));
    }
  }
});

app.post('/upload', upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: '未上传文件' });
    }

    const workbook = xlsx.readFile(req.file.path);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];

    const data = xlsx.utils.sheet_to_json(worksheet, { header: 1 });

    const firstColumnData = data
      .filter(row => row[0] && String(row[0]).trim())
      .map(row => String(row[0]).trim());

    const tempDir = path.join(__dirname, 'temp');
    if (fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true });
    }
    fs.mkdirSync(tempDir, { recursive: true });

    firstColumnData.forEach(item => {
      const folderName = item.replace(/[<>:"/\\|?*]/g, '_');
      const folderPath = path.join(tempDir, folderName);
      if (!fs.existsSync(folderPath)) {
        fs.mkdirSync(folderPath, { recursive: true });
      }
    });

    res.json({
      success: true,
      count: firstColumnData.length,
      folders: firstColumnData.map(item => item.replace(/[<>:"/\\|?*]/g, '_'))
    });

    fs.unlinkSync(req.file.path);

  } catch (error) {
    console.error('处理错误:', error);
    res.status(500).json({ error: '处理文件时出错: ' + error.message });
  }
});

app.get('/download', (req, res) => {
  const tempDir = path.join(__dirname, 'temp');

  if (!fs.existsSync(tempDir)) {
    return res.status(404).json({ error: '没有可下载的文件' });
  }

  const archive = archiver('zip', { zlib: { level: 9 } });
  const zipFileName = `folders_${Date.now()}.zip`;

  res.attachment(zipFileName);

  archive.pipe(res);

  archive.directory(tempDir, false);

  archive.finalize();
});

app.listen(port, () => {
  console.log(`服务器运行在 http://localhost:${port}`);
});
