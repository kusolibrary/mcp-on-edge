import { useCallback, useEffect, useRef, useState } from 'react'
import Peer, { DataConnection } from 'peerjs'
import type { ChatMessage, ConnectionMode, PeerMessage, PeerStatus } from '../types'

const ID_CHARS = 'abcdefghijkmnpqrstuvwxyz23456789' // 去掉易混淆字符
function genId(len = 8): string {
  let s = ''
  const arr = new Uint8Array(len)
  crypto.getRandomValues(arr)
  for (let i = 0; i < len; i++) s += ID_CHARS[arr[i] % ID_CHARS.length]
  return s
}

// STUN 服务器用于 NAT 穿透 (类似蒲公英的 P2P 组网探测)
// relay 模式需要 TURN 服务器；这里用公共 TURN (不稳定)，生产建议自建
const ICE_CONFIG: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun.miwifi.com:3478' },
    {
      urls: 'turn:turn.anyfirewall.com:443?transport=tcp',
      username: 'webrtc',
      credential: 'webrtc',
    },
  ],
  iceTransportPolicy: 'all',
}

export function usePeer() {
  const [myId, setMyId] = useState<string>('')
  const [status, setStatus] = useState<PeerStatus>('init')
  const [remoteId, setRemoteId] = useState<string>('')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [mode, setMode] = useState<ConnectionMode>('unknown')
  const [error, setError] = useState<string>('')

  const peerRef = useRef<Peer | null>(null)
  const connRef = useRef<DataConnection | null>(null)
  const modeTimerRef = useRef<number | null>(null)

  // 检测连接模式 (host / srflx / relay)
  const detectMode = useCallback(async (conn: DataConnection) => {
    const pc = conn.peerConnection
    if (!pc) return
    try {
      const stats = await pc.getStats(null)
      let selectedPair: RTCStats | null = null
      stats.forEach((report) => {
        const r = report as unknown as { type: string; nominated?: boolean; selected?: boolean }
        if (r.type === 'candidate-pair' && (r.nominated || r.selected)) {
          selectedPair = report
        }
      })
      const pair = selectedPair as unknown as { localCandidateId?: string } | null
      if (pair?.localCandidateId) {
        const local = stats.get(pair.localCandidateId) as unknown as { candidateType?: string } | undefined
        const t = local?.candidateType
        if (t === 'host') setMode('host')
        else if (t === 'srflx') setMode('srflx')
        else if (t === 'relay') setMode('relay')
        else setMode('unknown')
      }
    } catch {
      /* ignore */
    }
  }, [])

  const clearModeTimer = () => {
    if (modeTimerRef.current) {
      window.clearInterval(modeTimerRef.current)
      modeTimerRef.current = null
    }
  }

  const wireConnection = useCallback(
    (conn: DataConnection) => {
      connRef.current = conn
      setRemoteId(conn.peer)
      setStatus('connecting')

      conn.on('open', () => {
        setStatus('connected')
        // 先发一个 hello 让对端确认
        try {
          conn.send({ type: 'hello', id: myId, text: '', ts: Date.now() } satisfies PeerMessage)
        } catch {
          /* ignore */
        }
        // 定期检测连接模式
        detectMode(conn)
        clearModeTimer()
        modeTimerRef.current = window.setInterval(() => detectMode(conn), 3000)
      })

      conn.on('data', (data) => {
        const msg = data as PeerMessage
        if (!msg || typeof msg !== 'object') return
        if (msg.type === 'chat') {
          setMessages((prev) => [
            ...prev,
            { id: msg.id, text: msg.text, ts: msg.ts, from: 'peer' },
          ])
        }
        // hello 不显示
      })

      conn.on('close', () => {
        clearModeTimer()
        connRef.current = null
        setRemoteId('')
        setMode('unknown')
        setStatus('ready')
      })

      conn.on('error', (e) => {
        setError(String(e?.message ?? e))
      })
    },
    [myId, detectMode],
  )

  // 初始化 Peer
  useEffect(() => {
    let destroyed = false
    const createPeer = (attempt = 0) => {
      if (destroyed) return
      const id = genId(8)
      const peer = new Peer(id, {
        debug: 1,
        config: ICE_CONFIG,
      })
      peerRef.current = peer

      peer.on('open', (assignedId) => {
        if (destroyed) return
        setMyId(assignedId)
        setStatus('ready')
      })

      peer.on('connection', (conn) => {
        // 被叫：收到对方连接请求
        wireConnection(conn)
      })

      peer.on('error', (e: Error & { type?: string }) => {
        // ID 冲突 -> 重新生成
        if (e?.type === 'unavailable-id') {
          peer.destroy()
          if (attempt < 3 && !destroyed) createPeer(attempt + 1)
          return
        }
        if (e?.type === 'peer-unavailable') {
          setError('对方 ID 不在线或不存在')
          setStatus('ready')
          return
        }
        setError(String(e?.message ?? e))
        if (status !== 'connected') setStatus('ready')
      })

      peer.on('disconnected', () => {
        // 信令断开，尝试重连信令
        try {
          peer.reconnect()
        } catch {
          /* ignore */
        }
      })
    }
    createPeer()

    return () => {
      destroyed = true
      clearModeTimer()
      try {
        connRef.current?.close()
      } catch {
        /* ignore */
      }
      try {
        peerRef.current?.destroy()
      } catch {
        /* ignore */
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // 主动连接对方
  const connect = useCallback(
    (remotePeerId: string) => {
      const peer = peerRef.current
      if (!peer || !remotePeerId) return
      setError('')
      const cleanId = remotePeerId.trim().toLowerCase()
      if (cleanId === myId) {
        setError('不能连接自己')
        return
      }
      setStatus('connecting')
      const conn = peer.connect(cleanId, { reliable: true })
      wireConnection(conn)
    },
    [myId, wireConnection],
  )

  // 发送消息
  const send = useCallback(
    (text: string): boolean => {
      const conn = connRef.current
      if (!conn || !conn.open || !text.trim()) return false
      const msg: PeerMessage = {
        type: 'chat',
        id: crypto.randomUUID(),
        text: text.trim(),
        ts: Date.now(),
      }
      try {
        conn.send(msg)
      } catch {
        return false
      }
      setMessages((prev) => [
        ...prev,
        { id: msg.id, text: msg.text, ts: msg.ts, from: 'me' },
      ])
      return true
    },
    [],
  )

  // 主动断开
  const disconnect = useCallback(() => {
    clearModeTimer()
    try {
      connRef.current?.close()
    } catch {
      /* ignore */
    }
    connRef.current = null
    setRemoteId('')
    setMessages([])
    setMode('unknown')
    setStatus('ready')
  }, [])

  const clearError = useCallback(() => setError(''), [])

  return {
    myId,
    status,
    remoteId,
    messages,
    mode,
    error,
    connect,
    send,
    disconnect,
    clearError,
  }
}
