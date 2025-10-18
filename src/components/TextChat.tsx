'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useWebRTC } from '@/hooks/useWebRTC';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Send } from 'lucide-react';

export default function TextChat() {
  const [room, setRoom] = useState('');
  const [message, setMessage] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { messages, connectionState, connect, disconnect, sendMessage } = useWebRTC('text', room);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleConnect = useCallback(() => {
    if (room.trim()) {
      connect();
      setIsConnected(true);
    }
  }, [room, connect]);

  const handleDisconnect = useCallback(() => {
    disconnect();
    setIsConnected(false);
  }, [disconnect]);

  const handleSend = useCallback(() => {
    if (message.trim() && connectionState === 'connected') {
      sendMessage(message);
      setMessage('');
    }
  }, [message, connectionState, sendMessage]);

  return (
    <Card className="w-full h-full border rounded-xl bg-card flex flex-col">
      <CardHeader className="border-b px-6 py-4">
        <CardTitle className="text-xl font-semibold">Text Chat</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex items-center justify-center p-6 overflow-hidden">
        {!isConnected ? (
          <div className="flex flex-col items-center gap-8 w-full max-w-md mx-auto">
            <div className="text-center space-y-2">
              <h3 className="text-2xl font-semibold">Join a Room</h3>
              <p className="text-sm text-muted-foreground">Enter a room ID to start chatting</p>
            </div>
            <div className="w-full flex flex-col gap-6">
              <Input
                placeholder="Enter room ID"
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleConnect()}
                className="w-full h-12 text-center border rounded-md px-4"
              />
              <Button 
                onClick={handleConnect} 
                className="w-full h-12 px-4"
                disabled={!room.trim()}
              >
                Connect
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-4 w-full h-full">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 pb-4 border-b">
              <span className="text-sm text-muted-foreground">
                Room: <span className="font-medium text-foreground">{room}</span> • <span className="capitalize">{connectionState}</span>
              </span>
              <Button variant="outline" size="sm" onClick={handleDisconnect} className="px-4 py-2">
                Disconnect
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto rounded-lg border bg-muted/30 p-4 space-y-3 min-h-0">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.sender === 'local' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] sm:max-w-xs px-4 py-2.5 rounded-2xl text-sm ${
                      msg.sender === 'local'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-foreground border'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
            <div className="flex gap-2">
              <Input
                placeholder="Type a message..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                disabled={connectionState !== 'connected'}
                className="flex-1 border rounded-md px-4 py-2"
              />
              <Button 
                onClick={handleSend} 
                disabled={connectionState !== 'connected'} 
                size="icon"
                className="p-2"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
