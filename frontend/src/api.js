const JIEKOU = '/api'

async function qingqiu(lujing, xuanxiang = {}) {
    const xiangying = await fetch(JIEKOU + lujing, {
        headers: { 'Content-Type': 'application/json' },
        ...xuanxiang
    })
    if (!xiangying.ok) {
        const wenben = await xiangying.text()
        throw new Error(wenben || `请求失败（${xiangying.status}）`)
    }
    return xiangying.json()
}

// 查询整条链
export function quQukuai() {
    return qingqiu('/blocks')
}

// 查询节点信息
export function quJiedianXinxi() {
    return qingqiu('/nodeInfo')
}

// 挖矿：新增一个区块
export function waJue(shuju) {
    return qingqiu('/mineBlock', {
        method: 'POST',
        body: JSON.stringify({ data: shuju })
    })
}
