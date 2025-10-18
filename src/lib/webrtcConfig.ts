export const rtcConfig: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' }
  ]
};

export const mediaConstraints = {
  audio: { audio: true, video: false },
  video: { audio: true, video: true }
};
