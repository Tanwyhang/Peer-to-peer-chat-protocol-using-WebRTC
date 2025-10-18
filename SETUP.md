# P2P Chat Setup Guide

## SSL Certificate Setup (Required for iOS)

iOS devices require HTTPS to access camera/microphone. Follow these steps:

### 1. Install mkcert
```bash
npm install -g mkcert
```

### 2. Install local CA
```bash
mkcert -install
```

### 3. Generate certificates
```bash
mkcert localhost 192.168.0.179
```

This creates:
- `localhost.pem` (certificate)
- `localhost-key.pem` (private key)

Place these files in the project root directory.

### 4. Update IP address
If your local IP is different, replace `192.168.0.179` with your actual IP address in:
- The mkcert command above
- `next.config.ts` (allowedDevOrigins)

## Running the Server

```bash
npm run dev
```

Server will start on `https://localhost:3000` or `https://0.0.0.0:3000`

## Accessing from Devices

### Desktop
- Access via: `https://localhost:3000`

### Mobile (iOS/Android)
- Find your computer's local IP address
- Access via: `https://YOUR_IP:3000` (e.g., `https://192.168.0.179:3000`)
- Accept the security warning (self-signed certificate)

## Important Notes

### Browser Requirements
- **iOS Safari**: Requires HTTPS for camera/microphone access
- **Chrome/Firefox**: Works with HTTP on localhost, requires HTTPS for network access
- **Android**: Similar to Chrome requirements

### Network Configuration
- Ensure both devices are on the same network
- Firewall may need to allow port 3000
- Router may need port forwarding for external access

### WebRTC Connection
- Both users must join the **same room ID**
- First user to join waits for peer
- Second user triggers the connection
- Connection state: disconnected → connecting → connected

### Troubleshooting

#### "getUserMedia is undefined" on iOS
- Make sure you're using HTTPS
- Check SSL certificates are properly generated
- Verify you accepted the security warning

#### No peer connection
- Check both users entered the same room ID
- Check browser console for errors
- Verify signaling server is running
- Check network connectivity

#### Video/Audio not working
- Grant camera/microphone permissions
- Check device settings
- Try refreshing the page
- Check if media devices are available

#### Server logs show "leaving room" immediately
- This was fixed by removing disconnect from useEffect dependencies
- If still occurring, check for React strict mode double-mounting

### Development Tips

#### Enable Debug Logs
Debug logs are already enabled in the code. Check:
- Browser console for client-side logs (prefixed with `[WebRTC]`)
- Terminal for server-side logs (prefixed with `[Server]`)

#### Testing Locally
1. Open two browser windows/tabs
2. Both join the same room ID
3. Second window should trigger connection

#### Testing on Network
1. Open app on desktop: `https://localhost:3000`
2. Open app on mobile: `https://YOUR_IP:3000`
3. Both join the same room ID

## Architecture

### Components
- **TextChat**: P2P text messaging via WebRTC data channel
- **AudioChat**: P2P audio calls
- **VideoChat**: P2P video calls with audio

### Technology Stack
- Next.js 15.5.6
- Socket.io (signaling server)
- WebRTC (peer connections)
- Tailwind CSS v4
- shadcn/ui components
- Geist Mono font

### File Structure
```
chatp2p/
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── ui/
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── input.tsx
│   │   │   └── tabs.tsx
│   │   ├── AudioChat.tsx
│   │   ├── TextChat.tsx
│   │   ├── VideoChat.tsx
│   │   └── ModeSelector.tsx
│   ├── hooks/
│   │   └── useWebRTC.ts
│   └── lib/
│       ├── signalling.ts
│       ├── types.ts
│       ├── utils.ts
│       └── webrtcConfig.ts
├── server.js (Socket.io signaling server)
├── next.config.ts
├── tailwind.config.ts
├── postcss.config.mjs
└── package.json
```

## Configuration Files

### next.config.ts
```typescript
allowedDevOrigins: ['192.168.0.179']
```
Update with your local IP address.

### Tailwind CSS v4
Uses CSS-first configuration via `@theme` directive in `globals.css`.
No traditional `tailwind.config.js` needed for most customization.

### PostCSS
```javascript
plugins: {
  "@tailwindcss/postcss": {}
}
```

## Security Considerations

### Self-Signed Certificates
- Only for development
- Browsers will show security warnings
- Users must manually accept the certificate

### Production Deployment
- Use proper SSL certificates (Let's Encrypt, etc.)
- Configure STUN/TURN servers for NAT traversal
- Implement authentication/authorization
- Add rate limiting
- Secure signaling server

## Known Limitations

1. **No TURN server**: May not work across different networks/NATs
2. **No persistence**: Messages/calls are not saved
3. **No user authentication**: Anyone with room ID can join
4. **Room capacity**: Designed for 1-to-1 connections
5. **No recording**: Calls are not recorded
6. **Mirror control**: Cannot control how remote side displays video (CSS transforms are local only)

## Future Enhancements

- Add TURN server support
- Implement user authentication
- Add screen sharing
- Support group calls
- Add chat history
- Implement file sharing
- Add call recording
- Better error handling
- Reconnection logic
- Network quality indicators
