feat: complete P2P WebRTC chat application with text, audio, and video support

Implemented full-featured peer-to-peer communication platform with WebRTC,
Socket.io signaling, and modern UI using shadcn/ui components.

Features:
- P2P text messaging via WebRTC data channels
- Audio and video calling with media stream handling
- Camera switching (front/rear) on mobile devices
- Audio mute/unmute and video on/off controls
- Visual indicators for muted state and disconnected peers
- Responsive, centered layout with no overflow
- HTTPS support for iOS compatibility
- Network-wide access (0.0.0.0 binding)
- Comprehensive debug logging for WebRTC flow

UI/UX:
- Refactored all components to use shadcn/ui
- Removed hardcoded styling from UI components
- Added Geist Mono font
- Clean card-based design with proper spacing
- Mobile-first responsive design
- Viewport constraints (h-screen, overflow-hidden)

Configuration:
- Tailwind CSS v4 with minimal config
- SSL certificate setup with mkcert
- Cross-origin dev access (allowedDevOrigins)
- PostCSS with @tailwindcss/postcss plugin

Bug Fixes:
- Fixed RTCPeerConnection closed state errors
- Resolved socket listener duplication
- Fixed premature disconnect on re-renders
- Fixed camera switch freezing remote video (replaceTrack)
- Corrected global CSS padding issues
- Prevented multiple room leave events

Docs:
- Added SETUP.md with installation and troubleshooting
- Documented architecture and scaling considerations
- Added SSL certificate generation guide

Technical Changes:

File Structure:
```
src/
├── app/
│   ├── layout.tsx (Added Geist Mono font)
│   ├── page.tsx (Centered layout, removed navbar)
│   └── globals.css (Fixed padding, added viewport constraints)
├── components/
│   ├── ui/ (Removed all hardcoded styling)
│   ├── AudioChat.tsx (Refactored with proper spacing)
│   ├── TextChat.tsx (Refactored with proper spacing)
│   ├── VideoChat.tsx (Added camera switch, visual indicators)
│   └── ModeSelector.tsx (Simplified tabs)
├── hooks/
│   └── useWebRTC.ts (Added debug logs, fixed disconnect, exposed peerConnection)
└── lib/
    └── signalling.ts (Socket.io client setup)

server.js (HTTPS support, debug logging)
next.config.ts (Added allowedDevOrigins)
tailwind.config.ts (Created minimal config)
```

Component Updates:

useWebRTC Hook:
- Added comprehensive debug logging
- Fixed peer connection closed state checks
- Removed disconnect from useEffect dependencies to prevent premature cleanup
- Exposed peerConnection ref for camera switching
- Moved joinRoom after listener setup

VideoChat Component:
- Added camera switching functionality (front/rear)
- Implemented visual mute indicator overlay
- Added waiting state for disconnected peers
- Fixed video track replacement for camera switch
- Proper stream cleanup on camera switch

UI Components:
- Removed all hardcoded padding and styling
- Made components fully customizable via className prop
- Simplified component structure

Layout & Styling:
- Changed from min-h-screen to h-screen with overflow-hidden
- Used flex-1 for content areas to fill available space
- Proper flex layout throughout for responsive design
- Removed unnecessary responsive breakpoints
- Simplified spacing with consistent gap values

Server Configuration:

HTTPS Setup:
- Switched from HTTP to HTTPS for iOS compatibility
- Added SSL certificate support (cert.key, cert.crt)
- Changed hostname to 0.0.0.0 for network access

Signaling Server:
- Added detailed logging for all socket events
- Log room sizes and connection states
- Track join/leave/signal events with timestamps

Configuration Files:

next.config.ts:
```typescript
allowedDevOrigins: ['192.168.0.179']
```

tailwind.config.ts:
```typescript
content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"]
```

globals.css:
- Fixed global padding reset (removed hardcoded values)
- Added h-screen and overflow-hidden to html/body
- Kept box-sizing: border-box for predictable sizing

BREAKING CHANGES:
- Removed NavBar component
- Changed server from localhost to 0.0.0.0
- Requires HTTPS for iOS devices
- UI components now require explicit styling (no defaults)

Dependencies:
No new dependencies added. Uses existing:
- Next.js 15.5.6
- Socket.io 4.8.1
- Tailwind CSS 4.1.14
- shadcn/ui components
- Geist Mono font

Setup:
1. Generate SSL certificates: `mkcert create-ca && mkcert create-cert`
2. Update IP in next.config.ts if different from 192.168.0.179
3. Run server: `npm run dev`
4. Access via https://localhost:3000 or https://YOUR_IP:3000

Limitations:
- 1-to-1 connections only (no group calls)
- No TURN server (may not work across different networks)
- No persistence (in-memory only)
- No authentication
- Self-signed certificates (dev only)

Testing:
- Tested on desktop browsers (Chrome, Firefox)
- Tested on iOS Safari (requires HTTPS)
- Tested on local network with multiple devices
- Verified camera switching on mobile
- Confirmed audio/video mute functionality

Documentation:
- Created SETUP.md with comprehensive setup guide
- Added troubleshooting section
- Documented architecture and scaling considerations
- Included SSL certificate generation instructions

Future:
- Add TURN server support for NAT traversal
- Implement user authentication
- Add screen sharing capability
- Support group calls (SFU/MCU)
- Add chat history persistence
- Implement file sharing
- Add call recording
- Better error handling and reconnection logic
- Network quality indicators
