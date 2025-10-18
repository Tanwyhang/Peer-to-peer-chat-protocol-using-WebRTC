'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useWebRTC } from '@/hooks/useWebRTC';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Video, VideoOff, Mic, MicOff } from 'lucide-react';

export default function VideoChat() {
  const [room, setRoom] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);

  const { localStream, remoteStream, connectionState, connect, disconnect } = useWebRTC('video', room);

  useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
    }
  }, [localStream]);

  useEffect(() => {
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream;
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

  const toggleVideo = useCallback(() => {
    if (localStream) {
      localStream.getVideoTracks().forEach(track => {
        track.enabled = !track.enabled;
      });
      setIsVideoOff(!isVideoOff);
    }
  }, [localStream, isVideoOff]);

  return (
    <Card className="w-full h-full border rounded-xl bg-card flex flex-col">
      <CardHeader className="border-b px-6 py-4">
        <CardTitle className="text-xl font-semibold">Video Chat</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex items-center justify-center p-6 overflow-hidden">
        {!isConnected ? (
          <div className="flex flex-col items-center gap-8 w-full max-w-md mx-auto">
            <div className="text-center space-y-2">
              <h3 className="text-2xl font-semibold">Join a Room</h3>
              <p className="text-sm text-muted-foreground">Enter a room ID to start a video call</p>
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
            <div className="flex-1 grid gap-4 lg:grid-cols-2 min-h-0">
              <div className="relative bg-black rounded-lg overflow-hidden border shadow h-full">
                {remoteStream ? (
                  <video
                    ref={remoteVideoRef}
                    autoPlay
                    playsInline
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center space-y-2">
                      <VideoOff className="h-12 w-12 mx-auto text-muted-foreground" />
                      <p className="text-sm text-muted-foreground">Waiting for peer...</p>
                    </div>
                  </div>
                )}
                <span className="absolute bottom-3 left-3 text-xs font-medium bg-background/90 backdrop-blur px-2.5 py-1 rounded border">
                  Remote
                </span>
              </div>
              <div className="relative bg-muted rounded-lg overflow-hidden border shadow h-full">
                <video
                  ref={localVideoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                  style={{ transform: 'scaleX(-1)' }}
                />
                {isMuted && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="bg-background/90 backdrop-blur rounded-full p-4">
                      <MicOff className="h-8 w-8" />
                    </div>
                  </div>
                )}
                <span className="absolute bottom-3 left-3 text-xs font-medium bg-background/90 backdrop-blur px-2.5 py-1 rounded border">
                  You
                </span>
              </div>
            </div>
            <div className="flex justify-center gap-3 pt-2">
              <Button
                variant={isMuted ? 'destructive' : 'secondary'}
                size="icon"
                onClick={toggleMute}
                className="h-12 w-12 p-3"
              >
                {isMuted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
              </Button>
              <Button
                variant={isVideoOff ? 'destructive' : 'secondary'}
                size="icon"
                onClick={toggleVideo}
                className="h-12 w-12 p-3"
              >
                {isVideoOff ? <VideoOff className="h-5 w-5" /> : <Video className="h-5 w-5" />}
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
