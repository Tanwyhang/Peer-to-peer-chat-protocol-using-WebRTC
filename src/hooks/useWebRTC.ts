import { useState, useEffect, useRef, useCallback } from 'react';
import { ChatMode, Message, ConnectionState } from '@/lib/types';
import { rtcConfig, mediaConstraints } from '@/lib/webrtcConfig';
import { initSocket, joinRoom, leaveRoom } from '@/lib/signalling';

export const useWebRTC = (mode: ChatMode, room: string) => {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [connectionState, setConnectionState] = useState<ConnectionState>('disconnected');
  
  const peerConnection = useRef<RTCPeerConnection | null>(null);
  const dataChannel = useRef<RTCDataChannel | null>(null);
  const socket = useRef(initSocket());
  const isInitiator = useRef(false);

  const sendMessage = useCallback((text: string) => {
    if (dataChannel.current?.readyState === 'open') {
      const message: Message = {
        id: Date.now().toString(),
        text,
        timestamp: Date.now(),
        sender: 'local'
      };
      dataChannel.current.send(JSON.stringify(message));
      setMessages(prev => [...prev, message]);
    }
  }, []);

  const createPeerConnection = useCallback(() => {
    const pc = new RTCPeerConnection(rtcConfig);

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        socket.current.emit('signal', {
          room,
          data: { type: 'ice-candidate', candidate: event.candidate }
        });
      }
    };

    pc.ontrack = (event) => {
      setRemoteStream(event.streams[0]);
    };

    pc.onconnectionstatechange = () => {
      setConnectionState(pc.connectionState as ConnectionState);
    };

    if (mode === 'text') {
      const dc = pc.createDataChannel('chat');
      dc.onmessage = (event) => {
        const message: Message = JSON.parse(event.data);
        setMessages(prev => [...prev, { ...message, sender: 'remote' }]);
      };
      dc.onopen = () => setConnectionState('connected');
      dataChannel.current = dc;
    }

    pc.ondatachannel = (event) => {
      const dc = event.channel;
      dc.onmessage = (event) => {
        const message: Message = JSON.parse(event.data);
        setMessages(prev => [...prev, { ...message, sender: 'remote' }]);
      };
      dc.onopen = () => setConnectionState('connected');
      dataChannel.current = dc;
    };

    peerConnection.current = pc;
    return pc;
  }, [mode, room]);

  const connect = useCallback(async () => {
    console.log('[WebRTC] Connecting...', { mode, room });
    setConnectionState('connecting');
    
    // Remove old listeners
    socket.current.off('peer-joined');
    socket.current.off('signal');
    
    const pc = createPeerConnection();
    console.log('[WebRTC] Peer connection created');

    if (mode !== 'text') {
      try {
        console.log('[WebRTC] Requesting media access...', mediaConstraints[mode]);
        const stream = await navigator.mediaDevices.getUserMedia(mediaConstraints[mode]);
        console.log('[WebRTC] Media stream obtained', stream.getTracks());
        setLocalStream(stream);
        stream.getTracks().forEach(track => {
          console.log('[WebRTC] Adding track:', track.kind);
          pc.addTrack(track, stream);
        });
      } catch (error) {
        console.error('[WebRTC] Media access error:', error);
        setConnectionState('failed');
        return;
      }
    }

    socket.current.on('peer-joined', async () => {
      console.log('[WebRTC] Peer joined, creating offer');
      if (pc.signalingState !== 'closed') {
        isInitiator.current = true;
        const offer = await pc.createOffer();
        console.log('[WebRTC] Offer created:', offer);
        await pc.setLocalDescription(offer);
        socket.current.emit('signal', { room, data: { type: 'offer', offer } });
        console.log('[WebRTC] Offer sent');
      }
    });

    socket.current.on('signal', async (data: any) => {
      console.log('[WebRTC] Signal received:', data.type);
      if (pc.signalingState === 'closed') {
        console.log('[WebRTC] Connection closed, ignoring signal');
        return;
      }
      
      if (data.type === 'offer') {
        console.log('[WebRTC] Processing offer');
        await pc.setRemoteDescription(new RTCSessionDescription(data.offer));
        const answer = await pc.createAnswer();
        console.log('[WebRTC] Answer created:', answer);
        await pc.setLocalDescription(answer);
        socket.current.emit('signal', { room, data: { type: 'answer', answer } });
        console.log('[WebRTC] Answer sent');
      } else if (data.type === 'answer') {
        console.log('[WebRTC] Processing answer');
        await pc.setRemoteDescription(new RTCSessionDescription(data.answer));
      } else if (data.type === 'ice-candidate') {
        console.log('[WebRTC] Adding ICE candidate');
        await pc.addIceCandidate(new RTCIceCandidate(data.candidate));
      }
    });
    
    joinRoom(room);
    console.log('[WebRTC] Joined room:', room);
  }, [mode, room, createPeerConnection]);

  const disconnect = useCallback(() => {
    console.log('[WebRTC] Disconnecting from room:', room);
    localStream?.getTracks().forEach(track => track.stop());
    peerConnection.current?.close();
    dataChannel.current?.close();
    if (room) {
      leaveRoom(room);
    }
    setLocalStream(null);
    setRemoteStream(null);
    setConnectionState('disconnected');
    peerConnection.current = null;
    dataChannel.current = null;
  }, [localStream, room]);

  useEffect(() => {
    return () => {
      if (peerConnection.current) {
        disconnect();
      }
    };
  }, []);

  return {
    localStream,
    remoteStream,
    messages,
    connectionState,
    connect,
    disconnect,
    sendMessage
  };
};
