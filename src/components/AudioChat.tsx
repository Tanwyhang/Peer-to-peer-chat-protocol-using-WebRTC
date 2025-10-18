'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useWebRTC } from '@/hooks/useWebRTC';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Mic, MicOff } from 'lucide-react';

export default function AudioChat() {
  const [room, setRoom] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const { localStream, remoteStream, connectionState, connect, disconnect } = useWebRTC('audio', room);

  useEffect(() => {
    if (audioRef.current && remoteStream) {
      audioRef.current.srcObject = remoteStream;
    }
  }, [remoteStream]);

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

  const toggleMute = useCallback(() => {
    if (localStream) {
      localStream.getAudioTracks().forEach(track => {
        track.enabled = !track.enabled;
      });
      setIsMuted(!isMuted);
    }
  }, [localStream, isMuted]);

  return (
    <Card className="w-full h-full border rounded-xl bg-card flex flex-col">
      <CardHeader className="border-b px-6 py-4">
        <CardTitle className="text-xl font-semibold">Audio Chat</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex items-center justify-center p-6 overflow-hidden">
        {!isConnected ? (
          <div className="flex flex-col items-center gap-8 w-full max-w-md mx-auto">
            <div className="text-center space-y-2">
              <h3 className="text-2xl font-semibold">Join a Room</h3>
              <p className="text-sm text-muted-foreground">Enter a room ID to start an audio call</p>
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
            <div className="flex-1 flex flex-col items-center justify-center space-y-8 rounded-lg border bg-muted/30">
              <div className="text-center space-y-4">
                <div className="w-28 h-28 mx-auto rounded-full border-2 flex items-center justify-center bg-background shadow-lg">
                  <Mic className="h-14 w-14" />
                </div>
                <div>
                  <p className="text-xl font-semibold">
                    {connectionState === 'connected' ? 'Connected' : 'Connecting...'}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">Audio call in progress</p>
                </div>
              </div>
              <Button
                variant={isMuted ? 'destructive' : 'secondary'}
                size="lg"
                onClick={toggleMute}
                className="gap-2 px-6 py-3"
              >
                {isMuted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
                {isMuted ? 'Unmute' : 'Mute'}
              </Button>
            </div>
            <audio ref={audioRef} autoPlay />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
