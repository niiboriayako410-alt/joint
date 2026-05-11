# Excel 文件夹创建器

桌面应用 - 根据 Excel 文件第一列的内容批量创建文件夹，并保存为 ZIP 压缩包。

## 功能

- 选择 Excel 文件（.xlsx 或 .xls）
- 自动解析第一列内容
- 根据每行文字创建对应文件夹
- 保存为 ZIP 压缩包到本地

## 开发运行

```bash
# 安装依赖
npm install

# 构建前端
npm run build:react

# 启动应用
npm start
```

## 打包成 exe

```bash
# 完整打包（包含前端构建）
npm run build:exe
```

打包完成后，在 `dist` 目录下可以看到生成的安装包。

## 使用说明

1. 点击"选择文件"按钮选择 Excel 文件
2. 点击"生成文件夹"按钮处理文件
3. 点击"保存 ZIP 压缩包"选择保存位置
4. 解压 ZIP 文件即可获得所有文件夹
