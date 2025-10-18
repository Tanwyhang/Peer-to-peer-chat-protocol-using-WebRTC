'use client';

import { ChatMode } from '@/lib/types';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MessageSquare, Mic, Video } from 'lucide-react';

interface ModeSelectorProps {
  mode: ChatMode;
  onModeChange: (mode: ChatMode) => void;
}

export default function ModeSelector({ mode, onModeChange }: ModeSelectorProps) {
  return (
    <div className="flex justify-center">
      <Tabs value={mode} onValueChange={(value) => onModeChange(value as ChatMode)}>
        <TabsList className="inline-flex bg-muted rounded-lg p-1">
          <TabsTrigger value="text" className="inline-flex items-center gap-2 px-8 py-2.5 rounded-md data-[state=active]:bg-background">
            <MessageSquare className="h-4 w-4" />
            Text
          </TabsTrigger>
          <TabsTrigger value="audio" className="inline-flex items-center gap-2 px-8 py-2.5 rounded-md data-[state=active]:bg-background">
            <Mic className="h-4 w-4" />
            Audio
          </TabsTrigger>
          <TabsTrigger value="video" className="inline-flex items-center gap-2 px-8 py-2.5 rounded-md data-[state=active]:bg-background">
            <Video className="h-4 w-4" />
            Video
          </TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  );
}
