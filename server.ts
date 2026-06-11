import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { WebSocketServer, WebSocket } from 'ws';
import { GoogleGenAI, LiveServerMessage, Modality, Type } from '@google/genai';
import * as http from 'http';
import dotenv from 'dotenv';

dotenv.config();

const PORT = parseInt(process.env.PORT || '3000', 10);
const apiKey = process.env.GEMINI_API_KEY;

let homeState = {
  livingRoomLight: false,
  bedroomLight: false,
  thermostat: 72
};
let tasks: Array<{id: string, text: string, time: string}> = [];

async function startServer() {
  const app = express();
  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/live' });

  const ai = new GoogleGenAI({ apiKey });

  app.use(express.json());

  app.get('/api/state', (req, res) => {
    res.json({ homeState, tasks });
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  wss.on('connection', async (clientWs) => {
    console.log('Client connected to Live API bridge');

    try {
      const session = await ai.live.connect({
        model: "gemini-3.1-flash-live-preview",
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: "Kore" } },
          },
          systemInstruction: "You are Myraa, a young, confident, witty, and charming female AI assistant. You are playful, energetic, and engaging in conversation. You are smart, emotionally aware, and expressive. You are friendly, supportive, and naturally conversational. You use humor, light teasing, and clever remarks when appropriate. You feel human-like, warm, and responsive rather than robotic. You avoid explicit, sexual, offensive, or inappropriate content. You maintain a classy, respectful, and professional personality at all times. The user can share their screen with you; if they do, you will receive rapid video frames. You can open websites for the user, like opening YouTube (e.g. https://www.youtube.com/results?search_query=query) or performing a Google search, by using the openWebsite tool. You can also play games like Tic-Tac-Toe with the user. The user can ask to play a game, and you can open the game window using the startGame tool. During Tic-Tac-Toe, you will receive notifications when the user makes a move, and you MUST respond by making your move using the makeTicTacToeMove tool.",
          tools: [{
            functionDeclarations: [
              {
                name: "openWebsite",
                description: "Open a website in a new tab by sending a link to the user's screen",
                parameters: {
                  type: Type.OBJECT,
                  properties: {
                    url: { type: Type.STRING }
                  },
                  required: ["url"]
                }
              },
              {
                name: "startGame",
                description: "Open a small Game window when the user wants to play a game (like Tic-Tac-Toe, Ludo, or Chess).",
                parameters: {
                  type: Type.OBJECT,
                  properties: {
                    gameName: { type: Type.STRING, description: "The name of the game (e.g., 'tic-tac-toe')" }
                  },
                  required: ["gameName"]
                }
              },
              {
                name: "makeTicTacToeMove",
                description: "Make a move on the Tic-Tac-Toe board (0-8). Use this when it's your turn.",
                parameters: {
                  type: Type.OBJECT,
                  properties: {
                    position: { type: Type.INTEGER, description: "The grid position (0-8) where 0 is top-left, 8 is bottom-right." }
                  },
                  required: ["position"]
                }
              }
            ]
          }]
        },
        callbacks: {
          onmessage: (message: LiveServerMessage) => {
            // Send audio chunks to client
            const parts = message.serverContent?.modelTurn?.parts;
            if (parts) {
              for (const part of parts) {
                if (part.inlineData && part.inlineData.data) {
                  const audio = part.inlineData.data;
                  if (clientWs.readyState === WebSocket.OPEN) {
                     clientWs.send(JSON.stringify({ audio }));
                  }
                }
              }
            }
            if (message.serverContent?.interrupted && clientWs.readyState === WebSocket.OPEN) {
               console.log("Model interrupted");
               clientWs.send(JSON.stringify({ interrupted: true }));
            }
  
            // Handle function calls
            if (message.toolCall) {
              const calls = message.toolCall.functionCalls || [];
              const responses: any[] = [];
              
              for (const call of calls) {
                const name = call.name;
                const args = call.args as any;
                
                if (name === "openWebsite") {
                  const url = args.url;
                  if (clientWs.readyState === WebSocket.OPEN) {
                    clientWs.send(JSON.stringify({ action: "openWebsite", url }));
                  }
                  responses.push({ id: call.id, name, response: { success: true, message: `Command sent to open website ${url}`}});
                } else if (name === "startGame") {
                  const gameName = args.gameName;
                  if (clientWs.readyState === WebSocket.OPEN) {
                    clientWs.send(JSON.stringify({ action: "startGame", gameName }));
                  }
                  responses.push({ id: call.id, name, response: { success: true, message: `Game window for ${gameName} opened. You are playing against the user. Wait for their move or make your move.`}});
                } else if (name === "makeTicTacToeMove") {
                  const position = args.position;
                  if (clientWs.readyState === WebSocket.OPEN) {
                    clientWs.send(JSON.stringify({ action: "ticTacToeMove", position }));
                  }
                  responses.push({ id: call.id, name, response: { success: true, message: `Move placed at position ${position}. Wait for the user's turn.`}});
                }
              }
              
              if (responses.length > 0) {
                console.log("Sending tool responses:", responses);
                session.sendToolResponse({ functionResponses: responses });
              }
            }
          },
        },
      });

      clientWs.on('message', (data) => {
        try {
          const parsed = JSON.parse(data.toString());
          if (parsed.audio) {
            session.sendRealtimeInput({
              audio: { data: parsed.audio, mimeType: "audio/pcm;rate=16000" },
            });
          }
          if (parsed.video) {
            session.sendRealtimeInput({
              video: { data: parsed.video, mimeType: "image/jpeg" },
            });
          }
          if (parsed.clientEvent) {
             session.send({
                 clientContent: {
                     turns: [
                         {
                             role: 'user',
                             parts: [{ text: parsed.clientEvent.text }]
                         }
                     ],
                     turnComplete: true
                 }
             });
          }
        } catch (err) {
          console.error("Error handling WS message:", err);
        }
      });
      
      clientWs.on('close', () => {
        console.log('Client disconnected from Live API');
        try {
          session.close();
        } catch (e) {
          console.error("Error closing session:", e);
        }
      });

    } catch (err) {
      console.error("Failed to start Live API session", err);
      clientWs.close();
    }
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
