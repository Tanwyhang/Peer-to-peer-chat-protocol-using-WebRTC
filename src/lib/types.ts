export type ChatMode = 'text' | 'audio' | 'video';

export interface Message {
  id: string;
  text: string;
  timestamp: number;
  sender: 'local' | 'remote';
}

export interface SignalData {
  type: 'offer' | 'answer' | 'ice-candidate';
  room: string;
  data: RTCSessionDescriptionInit | RTCIceCandidateInit;
}

export type ConnectionState = 'disconnected' | 'connecting' | 'connected' | 'failed';
