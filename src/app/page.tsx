'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ChatPanel } from '@/components/chat';
import { EditorPanel } from '@/components/editor';
import { ExportSettings, VariantList } from '@/components/properties';
import { History, Settings } from 'lucide-react';

export default function Home() {
  return (
    <main className="flex h-screen w-screen overflow-hidden bg-zinc-950">
      {/* Left Panel - Chat (fixed width) */}
      <div className="h-full w-80 flex-shrink-0 border-r border-zinc-800">
        <ChatPanel />
      </div>

      {/* Center Panel - Editor (flexible) */}
      <div className="h-full min-w-0 flex-1 overflow-hidden">
        <EditorPanel />
      </div>

      {/* Right Panel - History & Settings (fixed width) */}
      <div className="flex h-full w-72 flex-shrink-0 flex-col border-l border-zinc-800 bg-zinc-950">
        <Tabs defaultValue="history" className="flex h-full flex-col">
          <TabsList className="mx-2 mt-2 grid w-auto grid-cols-2 bg-zinc-900">
            <TabsTrigger
              value="history"
              className="gap-1.5 data-[state=active]:bg-zinc-800"
            >
              <History className="h-4 w-4" />
              历史
            </TabsTrigger>
            <TabsTrigger
              value="settings"
              className="gap-1.5 data-[state=active]:bg-zinc-800"
            >
              <Settings className="h-4 w-4" />
              设置
            </TabsTrigger>
          </TabsList>
          <TabsContent value="history" className="mt-0 flex-1 overflow-hidden">
            <VariantList />
          </TabsContent>
          <TabsContent value="settings" className="mt-0 flex-1 overflow-hidden">
            <ExportSettings />
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
}
