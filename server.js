const express = require('express');
const multer = require('multer');
const xlsx = require('xlsx');
const fs = require('fs');
const path = require('path');
const { spawn, execSync } = require('child_process');

// 全局错误处理
process.on('uncaughtException', (err) => {
  console.error('程序出错:', err.message);
  console.log('按任意键退出...');
  if (process.stdin.setRawMode) {
    process.stdin.setRawMode(true);
    process.stdin.resume();
    process.stdin.on('data', process.exit);
  } else {
    setTimeout(() => process.exit(1), 3000);
  }
});

process.on('unhandledRejection', (err) => {
  console.error('未处理的错误:', err.message);
});

const app = express();
const PORT = 3000;

// 获取exe所在目录（打包后）或项目目录（开发时）
const baseDir = process.pkg ? path.dirname(process.execPath) : __dirname;
const publicDir = path.join(__dirname, 'public');
const uploadsDir = path.join(baseDir, 'uploads');

console.log('正在启动...');
console.log('程序目录:', baseDir);

// 确保uploads目录存在
try {
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
} catch (err) {
  console.error('创建uploads目录失败:', err.message);
}

// 配置文件上传
const storage = multer.diskStorage({
  destination: uploadsDir,
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage });

// 静态文件服务
app.use(express.static(publicDir));
app.use(express.json());

// 选择文件夹接口（使用原生Windows对话框）
app.get('/api/select-folder', (req, res) => {
  try {
    // 创建一个临时的VBScript文件来实现文件夹选择
    const vbsPath = path.join(uploadsDir, 'select_folder.vbs');
    const vbsContent = `
      Set shell = CreateObject("Shell.Application")
      Set folder = shell.BrowseForFolder(0, "选择目标文件夹", 0, "C:\\")
      If Not folder Is Nothing Then
        WScript.Echo folder.Items.Item.Path
      Else
        WScript.Echo ""
      End If
    `;

    // 写入VBS文件
    fs.writeFileSync(vbsPath, vbsContent);

    // 执行VBS脚本
    const result = execSync(`cscript //Nologo "${vbsPath}"`, {
      encoding: 'utf8',
      windowsHide: true,
      timeout: 10000
    }).trim();

    // 删除临时文件
    fs.unlinkSync(vbsPath);

    if (result) {
      res.json({ success: true, path: result });
    } else {
      res.json({ success: false, message: '用户取消选择' });
    }
  } catch (err) {
    console.error('选择文件夹失败:', err);
    res.json({ success: false, message: err.message });
  }
});

// 创建文件夹接口
app.post('/api/create-folders', upload.single('excel'), (req, res) => {
  try {
    const targetPath = req.body.targetPath;
    const excelFile = req.file;

    if (!excelFile || !targetPath) {
      return res.status(400).json({ success: false, message: '请上传Excel文件并指定目标路径' });
    }

    // 解析Excel
    const workbook = xlsx.readFile(excelFile.path);
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const data = xlsx.utils.sheet_to_json(sheet, { header: 1 });

    // 提取A列数据（跳过空值）
    const folderNames = data
      .map(row => row[0])
      .filter(name => name !== undefined && name !== null && String(name).trim() !== '');

    if (folderNames.length === 0) {
      return res.status(400).json({ success: false, message: 'A列没有有效数据' });
    }

    // 创建目标目录（如果不存在）
    if (!fs.existsSync(targetPath)) {
      fs.mkdirSync(targetPath, { recursive: true });
    }

    // 批量创建文件夹
    const created = [];
    const failed = [];

    folderNames.forEach(name => {
      const folderName = String(name).trim();
      // 过滤非法字符
      const safeName = folderName.replace(/[<>:"/\\|?*]/g, '_');
      const folderPath = path.join(targetPath, safeName);

      try {
        if (!fs.existsSync(folderPath)) {
          fs.mkdirSync(folderPath);
          created.push(safeName);
        } else {
          failed.push({ name: safeName, reason: '已存在' });
        }
      } catch (err) {
        failed.push({ name: safeName, reason: err.message });
      }
    });

    // 删除临时文件
    fs.unlinkSync(excelFile.path);

    res.json({
      success: true,
      totalFound: folderNames.length,
      createdCount: created.length,
      created,
      failed,
      targetPath
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 打开浏览器函数
function openBrowser(url) {
  try {
    spawn('cmd.exe', ['/c', 'start', '""', 'msedge', url], {
      detached: true,
      stdio: 'ignore'
    }).unref();
    console.log('已自动打开浏览器');
  } catch (err) {
    console.log('请手动打开浏览器访问:', url);
  }
}

// 启动服务器
const server = app.listen(PORT, () => {
  const url = `http://localhost:${PORT}`;
  console.log('===========================================');
  console.log(`服务器已启动: ${url}`);
  console.log('关闭此窗口即可停止服务');
  console.log('===========================================');
  openBrowser(url);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`端口 ${PORT} 已被占用，请关闭其他程序后重试`);
  } else {
    console.error('服务器启动失败:', err.message);
  }
  console.log('按任意键退出...');
  if (process.stdin.setRawMode) {
    process.stdin.setRawMode(true);
    process.stdin.resume();
    process.stdin.on('data', process.exit);
  } else {
    setTimeout(() => process.exit(1), 3000);
  }
});
