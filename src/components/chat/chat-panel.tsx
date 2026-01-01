'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Loader2, ImagePlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useChatStore } from '@/stores/chat-store';
import { useMotionStore } from '@/stores/motion-store';
import { MessageItem } from './message-item';
import { cn } from '@/lib/utils';

export function ChatPanel() {
  const [input, setInput] = useState('');
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { messages, isLoading, addUserMessage, addAssistantMessage, setLoading } = useChatStore();
  const { canvasWidth, canvasHeight, duration, fps, addVariant, setIsGenerating } = useMotionStore();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    addUserMessage(userMessage);
    setLoading(true);
    setIsGenerating(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          canvasWidth,
          canvasHeight,
          duration,
          fps,
          image: uploadedImage,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get response');
      }

      const data = await response.json();

      if (data.success && data.code) {
        // Register the generated code
        const variantName = addVariant(data.code, userMessage);
        addAssistantMessage(`${data.message}\n\n[动画 ID: ${variantName}]`);
      } else {
        addAssistantMessage(data.message || '生成失败，请重试');
      }

      // Clear uploaded image after use
      setUploadedImage(null);
    } catch (error) {
      console.error('Chat error:', error);
      addAssistantMessage('抱歉，发生了错误。请重试。');
    } finally {
      setLoading(false);
      setIsGenerating(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setUploadedImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const suggestions = [
    '创建一个倒计时动画',
    '添加一个弹跳的小球',
    '做一个文字淡入效果',
    '创建一个加载动画',
  ];

  return (
    <div className="flex h-full flex-col bg-zinc-950">
      {/* Header */}
      <div className="flex items-center gap-2 border-b border-zinc-800 px-4 py-3">
        <Sparkles className="h-5 w-5 text-violet-400" />
        <h2 className="font-semibold text-zinc-100">Motion AI</h2>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="mb-4 rounded-full bg-violet-500/10 p-4">
              <Sparkles className="h-8 w-8 text-violet-400" />
            </div>
            <h3 className="mb-2 text-lg font-medium text-zinc-100">
              开始创建动画
            </h3>
            <p className="mb-6 max-w-[280px] text-sm text-zinc-400">
              描述你想要的动画效果，AI 会帮你生成代码并实时预览。
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => setInput(suggestion)}
                  className="rounded-full border border-zinc-700 px-3 py-1.5 text-sm text-zinc-300 transition-colors hover:border-violet-500/50 hover:bg-violet-500/10"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((message) => (
              <MessageItem key={message.id} message={message} />
            ))}
            {isLoading && (
              <div className="flex items-center gap-2 text-zinc-400">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm">正在生成动画...</span>
              </div>
            )}
          </div>
        )}
      </ScrollArea>

      {/* Uploaded Image Preview */}
      {uploadedImage && (
        <div className="border-t border-zinc-800 p-3">
          <div className="relative inline-block">
            <img
              src={uploadedImage}
              alt="Uploaded reference"
              className="h-20 rounded-lg object-cover"
            />
            <button
              onClick={() => setUploadedImage(null)}
              className="absolute -right-2 -top-2 rounded-full bg-zinc-800 p-1 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200"
            >
              <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <p className="mt-1 text-xs text-zinc-500">参考图片已上传</p>
        </div>
      )}

      {/* Input */}
      <form onSubmit={handleSubmit} className="border-t border-zinc-800 p-4">
        <div className="flex items-end gap-2">
          {/* Image upload button */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-12 w-12 shrink-0 rounded-xl"
            onClick={() => fileInputRef.current?.click()}
          >
            <ImagePlus className="h-5 w-5 text-zinc-400" />
          </Button>

          <div className="relative flex-1">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="描述你想要的动画效果..."
              rows={1}
              className={cn(
                'w-full resize-none rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 pr-12 text-sm text-zinc-100',
                'placeholder:text-zinc-500 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500',
                'max-h-32 min-h-[48px]'
              )}
              style={{
                height: 'auto',
                minHeight: '48px',
              }}
            />
          </div>
          <Button
            type="submit"
            size="icon"
            disabled={!input.trim() || isLoading}
            className="h-12 w-12 shrink-0 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50"
          >
            {isLoading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Send className="h-5 w-5" />
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
