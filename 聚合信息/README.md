# 雪球网信息聚合推送系统

## 项目简介

这是一个自动收集雪球网特定用户发言的信息聚合推送系统，能够定时收集、归纳内容并推送到网页展示。

## 功能特性

- 🕒 **定时收集**: 每6小时自动收集雪球网用户"管我财"、"刘成岗"、"forcode"的发言
- 📝 **内容归纳**: 自动按用户和话题分类，提取关键信息生成摘要
- 🌐 **Web展示**: 简洁的滚动页面展示最新内容
- ⏰ **定时推送**: 每日19:00生成当日汇总并推送到页面
- 💾 **数据存储**: 保留最近3个月的数据历史
- 🔄 **自动更新**: 页面每5分钟自动刷新

## 技术栈

- **后端**: Node.js + Express
- **数据库**: SQLite
- **爬虫**: axios + cheerio
- **定时任务**: node-cron
- **前端**: HTML + CSS + 原生JavaScript

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 初始化数据库

```bash
node server.js --init
```

### 3. 启动服务

```bash
npm start
```

### 4. 访问页面

打开浏览器访问：http://localhost:3000

## 项目结构

```
聚合信息/
├── server.js          # 主服务器文件
├── database.js        # 数据库操作模块
├── crawler.js         # 爬虫模块
├── processor.js       # 数据处理模块
├── config.js          # 配置文件
├── public/
│   ├── index.html     # 主页面
│   ├── style.css      # 样式文件
│   └── script.js      # 前端脚本
├── data/             # 数据存储目录
├── logs/             # 日志目录
├── docs/             # 文档目录
└── README.md         # 项目说明
```

## 配置说明

在 `config.js` 中可以修改以下配置：

```javascript
module.exports = {
  port: 3000,                    // 服务端口
  dbPath: './data/snowball.db',  // 数据库路径
  crawlInterval: 6 * 60 * 60 * 1000, // 收集间隔（毫秒）
  pushTime: '19:00',            // 推送时间
  dataRetentionDays: 90,        // 数据保留天数
  users: ['管我财', '刘成岗', 'forcode'], // 监控用户
  requestTimeout: 30000,         // 请求超时
  maxRetryTimes: 3              // 最大重试次数
};
```

## API接口

### 获取今日发言
```
GET /api/today
```

### 获取历史数据
```
GET /api/history?days=30
```

### 获取用户列表
```
GET /api/users
```

## 注意事项

1. 请确保网络连接正常，能够访问雪球网
2. 首次运行可能需要较长时间初始化数据库
3. 数据库文件位于 `data/snowball.db`
4. 日志文件位于 `logs/` 目录

## 开发计划

- [x] 基础架构设计
- [x] 数据库设计
- [x] 爬虫功能
- [x] 数据处理
- [x] Web界面
- [ ] 用户管理功能
- [ ] 消息推送通知
- [ ] 数据可视化

## 贡献指南

欢迎提交 Issue 和 Pull Request！

## 许可证

MIT License