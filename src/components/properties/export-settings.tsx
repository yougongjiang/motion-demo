'use client';

import { useState, useCallback } from 'react';
import {
  Settings2,
  Film,
  Clock,
  Gauge,
  Download,
  Loader2,
  CheckCircle2,
  Terminal,
  Copy,
  ExternalLink,
} from 'lucide-react';
import { useMotionStore } from '@/stores/motion-store';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { getVariantCode } from '@/lib/motion';

const PRESET_SIZES = [
  { label: 'Square (1:1)', width: 400, height: 400 },
  { label: 'Landscape (16:9)', width: 640, height: 360 },
  { label: 'Portrait (9:16)', width: 360, height: 640 },
  { label: 'Instagram Post', width: 400, height: 400 },
  { label: 'Instagram Story', width: 360, height: 640 },
  { label: 'YouTube Thumbnail', width: 640, height: 360 },
  { label: 'HD (1280x720)', width: 1280, height: 720 },
  { label: 'Full HD (1920x1080)', width: 1920, height: 1080 },
];

const FPS_OPTIONS = [24, 30, 60];

interface ExportResult {
  success: boolean;
  message: string;
  methods?: Array<{
    name: string;
    description: string;
    command: string;
  }>;
  config?: {
    width: number;
    height: number;
    fps: number;
    duration: number;
    totalFrames: number;
  };
}

export function ExportSettings() {
  const {
    canvasWidth,
    canvasHeight,
    duration,
    fps,
    currentVariantName,
    variants,
    setCanvasSize,
    setDuration,
    setFps,
  } = useMotionStore();

  const [isExporting, setIsExporting] = useState(false);
  const [exportResult, setExportResult] = useState<ExportResult | null>(null);
  const [copiedCommand, setCopiedCommand] = useState<string | null>(null);

  const currentPreset = PRESET_SIZES.find(
    (p) => p.width === canvasWidth && p.height === canvasHeight
  );

  const currentVariant = variants.find((v) => v.name === currentVariantName);

  const handlePresetChange = (value: string) => {
    const preset = PRESET_SIZES.find((p) => p.label === value);
    if (preset) {
      setCanvasSize(preset.width, preset.height);
    }
  };

  const handleExport = useCallback(async () => {
    if (!currentVariantName) return;

    const code = getVariantCode(currentVariantName);
    if (!code) return;

    setIsExporting(true);
    setExportResult(null);

    try {
      const response = await fetch('/api/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          variantName: currentVariantName,
          code,
          width: canvasWidth,
          height: canvasHeight,
          fps,
          duration,
        }),
      });

      const data = await response.json();
      setExportResult(data);
    } catch (error) {
      setExportResult({
        success: false,
        message: error instanceof Error ? error.message : 'Export failed',
      });
    } finally {
      setIsExporting(false);
    }
  }, [currentVariantName, canvasWidth, canvasHeight, fps, duration]);

  const copyCommand = (command: string) => {
    navigator.clipboard.writeText(command);
    setCopiedCommand(command);
    setTimeout(() => setCopiedCommand(null), 2000);
  };

  return (
    <div className="space-y-6 p-4">
      <div className="flex items-center gap-2 text-zinc-100">
        <Settings2 className="h-4 w-4" />
        <h3 className="text-sm font-medium">导出设置</h3>
      </div>

      {/* Size Preset */}
      <div className="space-y-2">
        <Label className="flex items-center gap-1.5 text-xs text-zinc-400">
          <Film className="h-3.5 w-3.5" />
          画布尺寸
        </Label>
        <Select
          value={currentPreset?.label || 'custom'}
          onValueChange={handlePresetChange}
        >
          <SelectTrigger className="h-9 bg-zinc-900 text-sm">
            <SelectValue placeholder="Select size">
              {currentPreset?.label || `${canvasWidth}×${canvasHeight}`}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {PRESET_SIZES.map((preset) => (
              <SelectItem key={preset.label} value={preset.label}>
                {preset.label} ({preset.width}×{preset.height})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex gap-2 text-xs text-zinc-500">
          <span>
            {canvasWidth} × {canvasHeight}
          </span>
        </div>
      </div>

      {/* Duration */}
      <div className="space-y-2">
        <Label className="flex items-center gap-1.5 text-xs text-zinc-400">
          <Clock className="h-3.5 w-3.5" />
          时长: {duration}秒
        </Label>
        <Slider
          value={[duration]}
          onValueChange={([value]) => setDuration(value)}
          min={1}
          max={30}
          step={1}
          className="w-full"
        />
        <div className="flex justify-between text-xs text-zinc-500">
          <span>1s</span>
          <span>30s</span>
        </div>
      </div>

      {/* FPS */}
      <div className="space-y-2">
        <Label className="flex items-center gap-1.5 text-xs text-zinc-400">
          <Gauge className="h-3.5 w-3.5" />
          帧率
        </Label>
        <div className="flex gap-2">
          {FPS_OPTIONS.map((option) => (
            <button
              key={option}
              onClick={() => setFps(option)}
              className={`flex-1 rounded-lg border px-3 py-2 text-sm transition-colors ${
                fps === option
                  ? 'border-violet-500 bg-violet-500/10 text-violet-400'
                  : 'border-zinc-700 bg-zinc-900 text-zinc-400 hover:border-zinc-600'
              }`}
            >
              {option}fps
            </button>
          ))}
        </div>
      </div>

      {/* Info */}
      <div className="rounded-lg bg-zinc-900/50 p-3 text-xs text-zinc-500">
        <p>总帧数: {Math.round(duration * fps)} 帧</p>
        <p>
          预计文件大小: ~
          {Math.round(
            (canvasWidth * canvasHeight * duration * fps * 0.1) / 1024 / 1024
          )}{' '}
          MB
        </p>
        {currentVariant && (
          <p className="mt-1 text-violet-400">
            当前动画: {currentVariant.prompt.slice(0, 20)}...
          </p>
        )}
      </div>

      {/* Export Section */}
      <div className="space-y-3 border-t border-zinc-800 pt-4">
        <Button
          onClick={handleExport}
          disabled={!currentVariantName || isExporting}
          className="w-full bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500"
        >
          {isExporting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              准备导出...
            </>
          ) : (
            <>
              <Download className="mr-2 h-4 w-4" />
              准备导出
            </>
          )}
        </Button>

        {/* Export Result */}
        {exportResult && (
          <div className="space-y-3 rounded-lg border border-zinc-800 bg-zinc-900/50 p-3">
            <div className="flex items-center gap-2 text-sm">
              {exportResult.success ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <span className="text-emerald-400">配置已保存</span>
                </>
              ) : (
                <span className="text-red-400">{exportResult.message}</span>
              )}
            </div>

            {exportResult.methods && (
              <div className="space-y-2">
                <p className="text-xs text-zinc-400">选择导出方式：</p>
                {exportResult.methods.map((method, index) => (
                  <div
                    key={index}
                    className="rounded-lg border border-zinc-700 bg-zinc-800/50 p-2"
                  >
                    <div className="flex items-center gap-2 text-xs font-medium text-zinc-300">
                      <Terminal className="h-3 w-3" />
                      {method.name}
                    </div>
                    <p className="mt-1 text-xs text-zinc-500">
                      {method.description}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <code className="flex-1 truncate rounded bg-zinc-900 px-2 py-1 text-xs text-violet-400">
                        {method.command}
                      </code>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 w-7 p-0"
                        onClick={() => copyCommand(method.command)}
                      >
                        {copiedCommand === method.command ? (
                          <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {exportResult.config && (
              <div className="text-xs text-zinc-500">
                <p>
                  配置: {exportResult.config.width}×{exportResult.config.height}{' '}
                  @ {exportResult.config.fps}fps
                </p>
                <p>
                  {exportResult.config.duration}秒 ={' '}
                  {exportResult.config.totalFrames} 帧
                </p>
              </div>
            )}
          </div>
        )}

        {/* Quick Tips */}
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/30 p-3 text-xs">
          <p className="mb-2 font-medium text-zinc-300">💡 快速导出</p>
          <ol className="list-inside list-decimal space-y-1 text-zinc-500">
            <li>点击上方 &quot;准备导出&quot; 按钮</li>
            <li>
              在终端运行{' '}
              <code className="rounded bg-zinc-800 px-1 text-violet-400">pnpm remotion:render</code>
            </li>
            <li>视频会保存到 out/ 目录</li>
          </ol>
          <p className="mt-2 text-zinc-600">
            或者运行 <code className="rounded bg-zinc-800 px-1 text-violet-400">pnpm remotion:studio</code> 打开可视化编辑器
          </p>
        </div>
      </div>
    </div>
  );
}
