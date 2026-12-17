// 区块链节点入口：同时启动 HTTP 接口与命令行界面
const express = require("express");
const cors = require("cors");
const path = require("path");
const vorpal = require("vorpal")();
const cli = require("./cli");

// 与命令行共用同一份区块链与 P2P 实例
const { blockchain, p2p } = cli.qukuai;
const API_PORT = Number(process.env.PORT) || 3000;

// 启动 HTTP 接口，供前端页面调用
function qidongJiekou() {
  const app = express();
  app.use(cors());
  app.use(express.json());

  const luyou = express.Router();

  // 查询整条链
  luyou.get("/blocks", (req, res) => {
    res.send(blockchain.blockchain);
  });

  // 节点信息：端口、区块数、难度、整链是否有效
  luyou.get("/nodeInfo", (req, res) => {
    res.send({
      p2pPort: p2p.serverPort || null,
      apiPort: API_PORT,
      blockCount: blockchain.blockchain.length,
      difficulty: blockchain.difficulty,
      valid: blockchain.isValidChain(blockchain.blockchain),
    });
  });

  // 挖矿：新增一个区块
  luyou.post("/mineBlock", (req, res) => {
    const data = req.body && req.body.data;
    if (data == null || data === "") {
      res.status(400).send("data parameter is missing.");
      return;
    }
    const kaishi = Date.now();
    try {
      blockchain.mine(data);
      p2p.broadcastLatest();
      res.send({ ...blockchain.latestBlock, haoshi: Date.now() - kaishi });
    } catch (err) {
      res.status(500).send(err.message);
    }
  });

  // 已连接的 P2P 节点
  luyou.get("/peers", (req, res) => {
    res.send(
      p2p.peers.map((s) => {
        const host = s.peerInfo?.host || s.remoteAddress;
        const port = s.peerInfo?.port || s.remotePort;
        return `${host}:${port}`;
      }),
    );
  });

  // 同时挂在根路径与 /api 前缀下，前端开发代理与生产访问都能用
  app.use(luyou);
  app.use("/api", luyou);

  // 托管前端构建产物（frontend/dist），构建后可直接访问 http://127.0.0.1:3000
  app.use(express.static(path.join(__dirname, "..", "frontend", "dist")));

  app.listen(API_PORT, () => {
    console.log(`接口服务已启动：http://127.0.0.1:${API_PORT}`);
  });
}

qidongJiekou();
vorpal.use(cli);
