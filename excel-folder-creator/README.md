# Excel 文件夹创建器

根据 Excel 文件第一列的内容批量创建文件夹，并打包为 ZIP 下载。

## 功能

1. 上传 Excel 文件（.xlsx 或 .xls）
2. 自动解析第一列内容
3. 根据每行文字创建对应文件夹
4. 下载生成的 ZIP 压缩包

## 安装与运行

### 后端服务器

```bash
cd server
npm install
npm start
```

服务器将在 http://localhost:3001 运行

### 前端

```bash
cd client
npm install
npm start
```

前端将在 http://localhost:3000 运行

## 使用说明

1. 点击上传区域选择 Excel 文件
2. 点击"生成文件夹"按钮
3. 等待处理完成
4. 点击"下载 ZIP 压缩包"按钮下载所有文件夹

## Excel 文件要求

- 支持 .xlsx 和 .xls 格式
- 使用第一个工作表
- 第一列为文件夹名称（自动过滤空行）
- 无效字符会自动替换为下划线
