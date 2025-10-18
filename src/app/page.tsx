'use client';

import { useState } from 'react';
import { ChatMode } from '@/lib/types';
import ModeSelector from '@/components/ModeSelector';
import TextChat from '@/components/TextChat';
import AudioChat from '@/components/AudioChat';
import VideoChat from '@/components/VideoChat';

export default function Home() {
  const [mode, setMode] = useState<ChatMode>('text');

  return (
    <div className="h-screen flex flex-col items-center justify-center p-4 gap-4">
      <ModeSelector mode={mode} onModeChange={setMode} />
      <div className="flex-1 w-full max-w-5xl overflow-hidden">
        {mode === 'text' && <TextChat />}
        {mode === 'audio' && <AudioChat />}
        {mode === 'video' && <VideoChat />}
      </div>
    </div>
  );
}
