const WebSocket = require('ws')
const wss = new WebSocket.Server({ port: 8080 })

const rooms = {}

wss.on('connection', ws => {
    let myHash = null
    let myPeerId = null

    ws.on('message', msg => {
        const data = JSON.parse(msg)
        
        if (data.action === 'announce') {
            myHash = data.info_hash
            myPeerId = data.peer_id
            
            if (!rooms[myHash]) rooms[myHash] = {}
            rooms[myHash][myPeerId] = ws
            
            const toPeerId = data.to_peer_id
            if (toPeerId && rooms[myHash] && rooms[myHash][toPeerId]) {
                rooms[myHash][toPeerId].send(JSON.stringify(data))
            } else {
                ws.send(JSON.stringify({
                    action: 'announce',
                    info_hash: myHash,
                    interval: 30
                }))
            }
        }
    })

    ws.on('close', () => {
        if (myHash && myPeerId && rooms[myHash]) {
            delete rooms[myHash][myPeerId]
        }
    })
})

console.log('Signaling server running on ws://localhost:8080')