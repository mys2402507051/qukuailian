import './style.css'
import { quQukuai, quJiedianXinxi, waJue } from './api.js'

const app = document.querySelector('#app')

const zhuangtai = {
    qukuai: [],
    xinxi: null,
    jianyan: { wanbi: false, youxiao: true, wenti: [] },
    jiazai: true,
    cuowu: '',
    tishi: '',
    waJueZhong: false
}

app.innerHTML = `
<div class="yemian">
    <header class="dingbu">
        <div class="biaoshi">
            <div class="tubiao">
                <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="3" y="3" width="7" height="7" rx="1.6" />
                    <rect x="14" y="3" width="7" height="7" rx="1.6" />
                    <rect x="3" y="14" width="7" height="7" rx="1.6" />
                    <rect x="14" y="14" width="7" height="7" rx="1.6" />
                </svg>
            </div>
            <div>
                <h1>区块链浏览器</h1>
                <p class="fubiaoti">第一次作业 · 区块、链校验与 P2P 节点的可视化</p>
            </div>
        </div>
        <button id="shuaxin" class="anniu" type="button">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 12a9 9 0 1 1-3-6.7" />
                <path d="M21 3v6h-6" />
            </svg>
            刷新数据
        </button>
    </header>

    <section class="tongji" id="tongji"></section>

    <div class="lianggong">
        <section class="kapian">
            <h2 class="kapianbiaoti">发起一笔交易</h2>
            <p class="kapianshuoming">输入交易内容后点击挖矿，节点会计算哈希完成工作量证明并追加新区块。</p>
            <form id="wajuebiaodan" class="wajuebiaodan">
                <input id="shuru" class="shurukuang" type="text" placeholder="例如：张三向李四转账 10 元" autocomplete="off" />
                <button id="wajue" class="anniu zhuan" type="submit">开始挖矿</button>
            </form>
            <div id="tishi" class="tishi" hidden></div>
        </section>

        <section class="kapian">
            <h2 class="kapianbiaoti">整链校验</h2>
            <p class="kapianshuoming">浏览器会按区块内容重新计算 SHA-256，并检查前后链接与工作量。</p>
            <div id="jianyan" class="jianyan"></div>
        </section>
    </div>

    <section class="kapian">
        <div class="liebiaotou">
            <h2 class="kapianbiaoti">区块列表</h2>
            <span id="qukuaishu" class="shuliang"></span>
        </div>
        <div id="liebiao" class="liebiao"></div>
    </section>
</div>
`

const yuansu = {
    tongji: document.querySelector('#tongji'),
    tishi: document.querySelector('#tishi'),
    jianyan: document.querySelector('#jianyan'),
    liebiao: document.querySelector('#liebiao'),
    shuliang: document.querySelector('#qukuaishu'),
    biaodan: document.querySelector('#wajuebiaodan'),
    shuru: document.querySelector('#shuru'),
    wajue: document.querySelector('#wajue'),
    shuaxin: document.querySelector('#shuaxin')
}

function zhuanyi(zhi) {
    return String(zhi).replace(/[&<>"']/g, (zi) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[zi]))
}

function jianxie(zhi, qian = 10, hou = 8) {
    if (!zhi) return '-'
    if (zhi.length <= qian + hou) return zhi
    return `${zhi.slice(0, qian)}…${zhi.slice(-hou)}`
}

async function sha256(wenben) {
    const huanchong = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(wenben))
    return Array.from(new Uint8Array(huanchong))
        .map((zi) => zi.toString(16).padStart(2, '0'))
        .join('')
}

// 逐个区块重算哈希，校验内容、链接与工作量
async function yanzhengZhengLian(qukuai, nandu) {
    const wenti = []
    if (!qukuai.length) {
        return { wanbi: true, youxiao: false, wenti: ['链上还没有任何区块'] }
    }
    if (qukuai[0].previousHash !== '0') {
        wenti.push('创世区块的 previousHash 应为 0')
    }
    for (let i = 0; i < qukuai.length; i++) {
        const kuai = qukuai[i]
        const chongji = await sha256(`${kuai.index}${kuai.previousHash}${kuai.timestamp}${kuai.data}${kuai.nonce}`)
        // 创世区块的哈希是代码中固定写死的常量，不参与重算，只校验后续区块
        if (i > 0 && chongji !== kuai.hash) {
            wenti.push(`区块 #${kuai.index} 的哈希与内容不一致`)
        }
        const lingshu = (kuai.hash.match(/^0*/) || [''])[0].length
        if (lingshu < nandu) {
            wenti.push(`区块 #${kuai.index} 工作量不足（前导 0 仅 ${lingshu} 位，要求 ${nandu} 位）`)
        }
        if (i > 0 && kuai.previousHash !== qukuai[i - 1].hash) {
            wenti.push(`区块 #${kuai.index} 未正确链接到前一个区块`)
        }
    }
    return { wanbi: true, youxiao: wenti.length === 0, wenti }
}

function huizhiTongji() {
    const zuixin = zhuangtai.qukuai[zhuangtai.qukuai.length - 1]
    const xiangmu = [
        { biaoqian: '区块总数', zhi: zhuangtai.qukuai.length },
        { biaoqian: '最新高度', zhi: zuixin ? `#${zuixin.index}` : '-' },
        { biaoqian: '挖矿难度', zhi: zhuangtai.xinxi ? `${zhuangtai.xinxi.difficulty} 个前导 0` : '-' },
        { biaoqian: '接口端口', zhi: zhuangtai.xinxi ? zhuangtai.xinxi.apiPort : '-' }
    ]
    yuansu.tongji.innerHTML = xiangmu.map((xiang) => `
        <div class="tongjika">
            <span class="tongjibiaoti">${xiang.biaoqian}</span>
            <strong class="tongjizhi">${xiang.zhi}</strong>
        </div>
    `).join('')
}

function huizhiJianyan() {
    if (zhuangtai.jiazai) {
        yuansu.jianyan.innerHTML = '<p class="kongzhuangtai">正在校验…</p>'
        return
    }
    if (zhuangtai.cuowu) {
        yuansu.jianyan.innerHTML = `<p class="cuowu">无法连接节点：${zhuanyi(zhuangtai.cuowu)}</p>`
        return
    }
    const { youxiao, wenti } = zhuangtai.jianyan
    if (youxiao) {
        yuansu.jianyan.innerHTML = `
            <div class="jielun chenggong">
                <span class="zhuangtaidian"></span>
                整条链校验通过，${zhuangtai.qukuai.length} 个区块全部有效
            </div>
            <p class="kapianshuoming">哈希一致、前后链接完整、工作量证明均满足难度要求。</p>
        `
        return
    }
    yuansu.jianyan.innerHTML = `
        <div class="jielun shibai">
            <span class="zhuangtaidian"></span>
            发现 ${wenti.length} 处异常
        </div>
        <ul class="wenti">${wenti.map((xiang) => `<li>${zhuanyi(xiang)}</li>`).join('')}</ul>
    `
}

function huizhiQukuai() {
    yuansu.shuliang.textContent = `${zhuangtai.qukuai.length} 个区块`
    if (zhuangtai.jiazai) {
        yuansu.liebiao.innerHTML = '<p class="kongzhuangtai">正在加载区块…</p>'
        return
    }
    if (zhuangtai.cuowu) {
        yuansu.liebiao.innerHTML = `<p class="cuowu">读取区块失败：${zhuanyi(zhuangtai.cuowu)}</p>`
        return
    }
    const daoxu = [...zhuangtai.qukuai].reverse()
    yuansu.liebiao.innerHTML = daoxu.map((kuai, xia) => `
        <article class="qukuaika ${xia === 0 ? 'zuixin' : ''}" style="animation-delay:${Math.min(xia, 8) * 40}ms">
            <div class="kuaitou">
                <span class="gaodu">#${kuai.index}</span>
                ${xia === 0 ? '<span class="biaoqian">最新</span>' : ''}
                <span class="shijian">${new Date(kuai.timestamp).toLocaleString('zh-CN')}</span>
            </div>
            <p class="shuju">${zhuanyi(kuai.data)}</p>
            <dl class="ziduan">
                <div><dt>哈希</dt><dd class="hash" title="${zhuanyi(kuai.hash)}">${jianxie(kuai.hash)}</dd></div>
                <div><dt>前一个哈希</dt><dd class="hash" title="${zhuanyi(kuai.previousHash)}">${jianxie(kuai.previousHash)}</dd></div>
                <div><dt>随机数</dt><dd>${kuai.nonce}</dd></div>
            </dl>
        </article>
    `).join('')
}

function xianshiTishi(wenben, leixing = 'zhengchang') {
    yuansu.tishi.hidden = false
    yuansu.tishi.className = `tishi ${leixing}`
    yuansu.tishi.textContent = wenben
}

async function jiazaiShuju() {
    zhuangtai.jiazai = true
    zhuangtai.cuowu = ''
    huizhiJianyan()
    huizhiQukuai()
    try {
        const [qukuai, xinxi] = await Promise.all([quQukuai(), quJiedianXinxi()])
        zhuangtai.qukuai = qukuai
        zhuangtai.xinxi = xinxi
        zhuangtai.jianyan = await yanzhengZhengLian(qukuai, xinxi.difficulty)
    } catch (cuowu) {
        zhuangtai.cuowu = cuowu.message
    } finally {
        zhuangtai.jiazai = false
        huizhiTongji()
        huizhiJianyan()
        huizhiQukuai()
    }
}

yuansu.biaodan.addEventListener('submit', async (shijian) => {
    shijian.preventDefault()
    const shuju = yuansu.shuru.value.trim()
    if (!shuju) {
        xianshiTishi('请先填写交易内容', 'cuowu')
        return
    }
    if (zhuangtai.waJueZhong) return
    zhuangtai.waJueZhong = true
    yuansu.wajue.disabled = true
    yuansu.wajue.textContent = '挖矿中…'
    xianshiTishi('正在计算工作量证明，请稍候…', 'jinxing')
    try {
        const xinkuai = await waJue(shuju)
        xianshiTishi(`已挖出区块 #${xinkuai.index}，耗时 ${xinkuai.haoshi} 毫秒`, 'zhengchang')
        yuansu.shuru.value = ''
        await jiazaiShuju()
    } catch (cuowu) {
        xianshiTishi(`挖矿失败：${cuowu.message}`, 'cuowu')
    } finally {
        zhuangtai.waJueZhong = false
        yuansu.wajue.disabled = false
        yuansu.wajue.textContent = '开始挖矿'
    }
})

yuansu.shuaxin.addEventListener('click', () => {
    jiazaiShuju()
})

jiazaiShuju()
