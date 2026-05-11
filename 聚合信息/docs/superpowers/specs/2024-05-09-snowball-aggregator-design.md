# 雪球网信息聚合推送系统设计文档

## 1. 项目概述

### 1.1 项目目标
创建一个自动收集雪球网特定用户发言的信息聚合推送系统，实现定时收集、内容归纳和网页展示功能。

### 1.2 需求概述
- 收集雪球网用户"管我财"、"刘成岗"、"forcode"的发言
- 每6小时自动收集一次数据
- 对发言内容进行混合模式归纳（按用户，再按话题分类）
- 每日19:00将内容推送到web页面
- 使用滚动页面展示最新内容
- 保留最近3个月的数据历史

## 2. 系统架构

### 2.1 技术栈
- **后端**: Node.js + Express
- **数据库**: SQLite (轻量级，无需额外配置)
- **爬虫**: axios + cheerio
- **定时任务**: node-cron
- **前端**: 静态HTML + CSS + 原生JavaScript

### 2.2 架构图
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   数据收集      │    │   数据处理      │    │   数据推送      │
│   (每6小时)     │───▶│   (实时)        │───▶│   (每日19:00)   │
│                 │    │                 │    │                 │
│ - 爬取雪球网    │    │ - 内容归纳      │    │ - 生成汇总页面  │
│ - 解析HTML      │    │ - 话题分类      │    │ - 更新前端      │
│ - 存储原始数据  │    │ - 提取关键信息  │    │ - 发送推送      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 ▼
                    ┌─────────────────┐
                    │   数据存储      │
                    │                 │
                    │ - SQLite数据库  │
                    │ - 保留3个月数据 │
                    └─────────────────┘
```

## 3. 模块设计

### 3.1 数据收集模块 (crawler.js)

#### 功能描述
- 定时访问雪球网API
- 解析用户发言内容
- 处理反爬策略
- 错误重试机制

#### 主要接口
```javascript
// 收集单个用户的最新发言
async function collectUserPosts(username, limit = 20)

// 收集所有指定用户的发言
async function collectAllUsers()

// 定时收集任务
function startCrawler()
```

#### 技术实现
- 使用 axios 发送 HTTP 请求
- 设置随机延迟 (1-3秒) 避免请求过快
- 轮换 User-Agent
- 错误重试最多3次

### 3.2 数据处理模块 (processor.js)

#### 功能描述
- 对收集到的内容进行归纳总结
- 按用户和话题分类
- 提取关键信息和观点
- 生成摘要

#### 主要接口
```javascript
// 处理单个用户的发言
async function processUserPosts(username, posts)

// 按话题分类发言
function categorizeByTopic(posts)

// 生成当日汇总
async function generateDailySummary()
```

#### 归纳算法
1. 按用户分组显示
2. 每个用户的发言按时间倒序
3. 相同话题的发言合并显示
4. 提取每个话题的关键观点
5. 生成简短摘要（20-50字）

### 3.3 数据存储模块 (database.js)

#### 数据库设计
```sql
-- 用户表
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    display_name TEXT,
    last_updated TIMESTAMP
);

-- 发言表
CREATE TABLE posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    content TEXT NOT NULL,
    raw_content TEXT,
    publish_time TIMESTAMP,
    collected_time TIMESTAMP,
    topic TEXT,
    summary TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- 日志表
CREATE TABLE logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL,
    message TEXT NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### 主要接口
```javascript
// 初始化数据库
async function initDatabase()

// 保存用户发言
async function savePost(post)

// 获取当日发言
async function getTodayPosts()

// 获取历史数据
async function getHistoryData(days = 90)
```

### 3.4 定时任务模块

#### 任务配置
```javascript
// 数据收集任务（每6小时）
'0 */6 * * *'

// 每日推送任务（19:00）
'0 19 * * *'
```

#### 任务执行流程
1. 检查上次执行时间
2. 执行数据收集/推送
3. 记录执行日志
4. 发送通知（如失败）

### 3.5 Web界面模块

#### 页面设计
- 简单的滚动布局
- 最新内容在顶部
- 按用户和时间分组显示
- 响应式设计，支持移动端

#### 主要功能
- 自动刷新（每5分钟）
- 时间筛选器
- 用户筛选器
- 分页加载

## 4. 安全与稳定性

### 4.1 反爬策略
- 随机请求间隔
- User-Agent 轮换
- IP 请求限制
- Cookie 处理

### 4.2 错误处理
- 网络请求超时
- 解析错误重试
- 数据库连接失败
- 系统异常捕获

### 4.3 日志记录
- 操作日志
- 错误日志
- 性能日志
- 数据变更日志

## 5. 部署说明

### 5.1 环境要求
- Node.js >= 14.0
- npm >= 6.0
- 磁盘空间 >= 1GB

### 5.2 安装步骤
1. 克隆项目代码
2. 安装依赖：`npm install`
3. 初始化数据库：`node server.js --init`
4. 启动服务：`npm start`
5. 访问：http://localhost:3000

### 5.3 配置文件
```javascript
// config.js
module.exports = {
  port: 3000,
  dbPath: './data/snowball.db',
  crawlInterval: 6 * 60 * 60 * 1000, // 6小时
  pushTime: '19:00',
  dataRetentionDays: 90,
  users: ['管我财', '刘成岗', 'forcode'],
  requestTimeout: 30000,
  maxRetryTimes: 3
};
```

## 6. 性能优化

### 6.1 数据库优化
- 定期清理旧数据
- 添加索引优化查询
- 数据库连接池

### 6.2 缓存策略
- 内存缓存热点数据
- 定时任务结果缓存
- 前端静态资源缓存

### 6.3 异步处理
- 使用 async/await
- Promise 错误处理
- 并发控制

## 7. 监控与维护

### 7.1 监控指标
- 服务运行状态
- 数据收集成功率
- 数据库性能
- 系统资源使用

### 7.2 定期维护
- 数据备份
- 日志清理
- 系统更新
- 依赖升级

## 8. 扩展性设计

### 8.1 功能扩展点
- 支持更多数据源
- 增加机器学习分析
- 添加用户交互功能
- 集成消息推送

### 8.2 架构扩展
- 微服务化改造
- 消息队列引入
- 分布式部署
- 负载均衡

## 9. 测试计划

### 9.1 单元测试
- 数据库操作测试
- 业务逻辑测试
- 爬虫功能测试

### 9.2 集成测试
- 定时任务测试
- 数据流测试
- 接口测试

### 9.3 性能测试
- 并发请求测试
- 数据库压力测试
- 长时间运行测试

## 10. 风险评估

### 10.1 技术风险
- 雪球网接口变更
- 反爬策略升级
- 数据量增长过快

### 10.2 应对措施
- 监控接口变更
- 定期更新爬虫策略
- 优化存储结构
- 增加服务器资源

---

*设计文档创建时间：2024年5月9日*
*版本：1.0*