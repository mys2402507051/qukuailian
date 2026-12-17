# 第一次作业：区块链实现与前端可视化

使用 Node.js 手写区块链基础模块（区块、链校验、P2P 网络、命令行），并提供 Express 接口与 Vite 前端页面，可在浏览器中查看区块、发起交易并校验整条链。

## 目录结构

```
qukuailianshixian/
├─ blockchainemo/            区块链节点
│  ├─ Block.js               区块结构、哈希计算、创世区块
│  ├─ Blockchain.js          区块链主类：出块、校验、替换链
│  ├─ P2p.js                 P2P 网络：节点连接、广播、同步
│  ├─ messages.js            节点间消息封装
│  ├─ messages-type.js       消息类型常量
│  ├─ cli.js                 命令行界面（vorpal）
│  ├─ index.js               入口：启动 HTTP 接口 + 命令行
│  ├─ test-blockchain.js     区块与链测试
│  ├─ test-messages.js       消息模块测试
│  └─ test-P2p.js            P2P 模块测试
└─ frontend/                 前端页面（Vite）
   ├─ index.html
   ├─ vite.config.js         开发代理：/api -> http://127.0.0.1:3000
   └─ src/
      ├─ main.js             页面逻辑与 SHA-256 整链校验
      ├─ api.js              接口封装
      └─ style.css           页面样式
```

## 运行方式

### 1. 启动区块链节点（含接口）

```bash
cd blockchainemo
npm install
node index.js
```

启动后：

- HTTP 接口：http://127.0.0.1:3000
- 命令行界面：同时进入 `blockchain>>>>>>>>>` 提示符，可用 `mine <数据>`、`connect <host> <port>`、`open <port>`、`api <port>` 等命令

### 2. 启动前端

```bash
cd frontend
npm install
npm run dev
```

浏览器打开 http://127.0.0.1:5174

也可以先 `npm run build`，再由节点直接托管构建产物：http://127.0.0.1:3000

## 接口说明

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | /blocks | 查询整条链 |
| GET | /nodeInfo | 节点信息：P2P 端口、接口端口、区块数、难度、整链是否有效 |
| POST | /mineBlock | 新增区块，请求体 `{ "data": "交易内容" }` |
| GET | /peers | 已连接的 P2P 节点列表 |

## 测试

```bash
cd blockchainemo
node test-blockchain.js
node test-messages.js
node test-P2p.js
```
