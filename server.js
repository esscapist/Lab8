const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { WebSocketServer } = require('ws');
const messages = [];
const waiting = new Set();

function add(message) {
    messages.push(message);
    for (const res of waiting) res.end(JSON.stringify(message));
    waiting.clear();
    for (const client of wss.clients) client.send(JSON.stringify(message));
}

const server = http.createServer((req, res) => {
    if (['/', '/ajax', '/comet', '/websocket'].includes(req.url)) {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(fs.readFileSync(path.join(__dirname, 'index.html')));
    } else if (req.method === 'GET' && req.url === '/api/messages') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(messages));
    } else if (req.method === 'POST' && req.url === '/api/messages') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
            add(JSON.parse(body));
            res.end('ok');
        });
    } else if (req.url === '/api/poll') {
        res.setHeader('Content-Type', 'application/json');
        waiting.add(res);
        res.on('close', () => waiting.delete(res));
    } else {
        res.writeHead(404);
        res.end();
    }
});

const wss = new WebSocketServer({ server });
wss.on('connection', ws => {
    ws.send(JSON.stringify(messages));
    ws.on('message', data => add(JSON.parse(data.toString())));
});
server.listen(3000);
