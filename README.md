# 第一次作业：区块链基础实现

使用 Node.js 手写实现的区块链基础模块，包含区块结构、链式校验、P2P 网络广播与命令行交互。

## 文件说明

| 文件 | 作用 |
| --- | --- |
| Block.js | 区块结构定义、哈希计算与工作量校验 |
| Blockchain.js | 区块链主类，负责出块、校验与链数据持久化 |
| P2p.js | P2P 网络：节点连接、消息广播与同步 |
| messages.js / messages-type.js | 节点间消息的封装与类型定义 |
| cli.js | 命令行交互界面 |
| index.js | 程序入口 |
| test-blockchain.js / test-messages.js / test-P2p.js | 各模块的测试脚本 |

## 运行方式

```bash
npm install
node index.js        # 启动节点
node cli.js          # 命令行交互
```

## 测试

```bash
node test-blockchain.js
node test-messages.js
node test-P2p.js
```
