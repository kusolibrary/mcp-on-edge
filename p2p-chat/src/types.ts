export type PeerStatus =
  | 'init'          // 初始化中
  | 'ready'         // 已获取 ID，等待连接
  | 'connecting'    // 正在连接对方
  | 'connected'     // 已连接，可聊天
  | 'disconnected'  // 已断开
  | 'error'         // 出错

// 连接模式 (类似蒲公英的组网状态显示)
export type ConnectionMode =
  | 'unknown'  // 未知
  | 'host'     // 局域网直连 (host candidate)
  | 'srflx'   // P2P 穿透 (NAT traversal, server-reflexive)
  | 'relay'   // 中继转发 (TURN relay)

export interface ChatMessage {
  id: string
  text: string
  ts: number
  from: 'me' | 'peer'
}

export interface PeerMessage {
  type: 'chat' | 'hello'
  id: string
  text: string
  ts: number
}
