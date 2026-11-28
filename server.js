import http from 'http';
import fs from 'fs';
import path from "path";
import { fileURLToPath } from "url";
import { WebSocketServer } from 'ws';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


const PORT = 3001;

const server = http.createServer();

server.on("request", (req, res) => {
    

    const filePath = path.join(__dirname, "public", req.url === "/" ? "index.html" : req.url);

    fs.readFile(filePath, (err, file) => {
        if (err) {
            res.writeHead(404);
            res.end("File not found");
            return;
        }

        const ext = path.extname(filePath);

        const contentTypes = {
            ".html": "text/html",
            ".js": "text/javascript",
            ".css": "text/css"
        };

        res.writeHead(200, {
            "Content-Type": contentTypes[ext] || "application/octet-stream"
        });

        res.end(file);
    });



})



const wss = new WebSocketServer({ server });

wss.on("connection", (socket,req) => {
    const username = new URL(req.url, "http://localhost").searchParams.get(
        "username",
    );

    wss.clients.forEach((client) => {
        client.send(JSON.stringify({"type": "system", "text": `${username} joined`}))
    });
    

    socket.on("message", (message) => {
        const data = JSON.parse(message)

        wss.clients.forEach((client) => {
            client.send(JSON.stringify({ "type": "chat", "username": data.username, "text": data.text }))
        })
        
    })

    socket.on("close", () => {
        wss.clients.forEach((client) => {
            client.send(JSON.stringify({"type": "system", "text": `${username} left`}))
        })
    })
})

wss.on("error", (error) => {
    console.log("WebSocket server error:", error);
});

server.listen(PORT, () => {
    console.log("Chat server running at http://localhost:3001")
})