# Motion Graph Editor - 开发计划

## 项目概述

一个基于 AI 对话的动效编辑平台，用户可以通过自然语言描述生成和编辑 Motion Graphics。

### 核心特性

- **左右分栏布局**：左侧 AI 对话面板，右侧编辑预览区
- **可视化编辑器**：图层管理、属性编辑、时间轴控制
- **AI 指令系统**：自然语言生成和修改动效配置
- **实时预览**：GSAP 驱动的动效预览引擎

### MVP 范围

- ✅ 完整的编辑器 + 简单 AI 对话
- ✅ 基础动画（位移、缩放、旋转、透明度）
- ✅ 匿名使用，无需登录

---

## 技术栈

### 前端

| 技术 | 版本 | 用途 |
|------|------|------|
| React | 19.x | UI 框架 |
| Next.js | 15.x | 全栈框架 (App Router) |
| GSAP | 3.12.x | 动效预览引擎 |
| Tailwind CSS | 3.4.x | 样式系统 |
| Zustand | 5.x | 状态管理 |
| shadcn/ui | latest | UI 组件库 |
| Zod | 3.x | Schema 验证 |

### 后端

| 技术 | 用途 |
|------|------|
| Next.js API Routes | API 层 |
| Google Gemini API | AI 对话处理 |
| Supabase | 数据存储 (Phase 2) |

### 部署

| 平台 | 用途 |
|------|------|
| Vercel | 主应用托管 |
| Cloudflare R2 | 媒体存储 (Phase 2) |

---

## 项目架构

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend                              │
├──────────────────────┬──────────────────────────────────────┤
│    Chat Panel        │           Editor Panel               │
│  ┌────────────────┐  │  ┌─────────────────────────────────┐ │
│  │ Message List   │  │  │          Canvas                 │ │
│  │                │  │  │   (GSAP Animated Layers)        │ │
│  │                │  │  │                                 │ │
│  │                │  │  └─────────────────────────────────┘ │
│  │                │  │  ┌─────────────┬───────────────────┐ │
│  │                │  │  │ Layer List  │ Property Panel    │ │
│  └────────────────┘  │  │             │                   │ │
│  ┌────────────────┐  │  └─────────────┴───────────────────┘ │
│  │  Chat Input    │  │  ┌─────────────────────────────────┐ │
│  └────────────────┘  │  │          Timeline               │ │
│                      │  └─────────────────────────────────┘ │
└──────────────────────┴──────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    State (Zustand)                           │
├───────────────────┬───────────────────┬─────────────────────┤
│   Project Store   │    Chat Store     │     UI Store        │
│   (动效配置 JSON)  │   (对话历史)       │    (界面状态)        │
└───────────────────┴───────────────────┴─────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      Backend API                             │
├─────────────────────────────────────────────────────────────┤
│  /api/chat  →  OpenAI GPT-4o  →  JSON Response  →  Store    │
└─────────────────────────────────────────────────────────────┘
```

---

## 数据结构设计

### Project Schema

```typescript
interface MotionProject {
  id: string;
  name: string;
  canvas: CanvasConfig;
  layers: Layer[];
  createdAt: number;
  updatedAt: number;
}

interface CanvasConfig {
  width: number;        // 画布宽度 (px)
  height: number;       // 画布高度 (px)
  backgroundColor: string;
  duration: number;     // 总时长 (秒)
  fps: number;          // 帧率
}

interface Layer {
  id: string;
  name: string;
  type: 'image' | 'text' | 'shape' | 'video';
  visible: boolean;
  locked: boolean;
  zIndex: number;
  content: TextContent | ShapeContent | ImageContent;
  transform: Transform;
  animations: Animation[];
}

interface Transform {
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;     // 角度
  scaleX: number;
  scaleY: number;
  opacity: number;      // 0-1
  anchorX: number;      // 0-1 锚点
  anchorY: number;
}

interface Animation {
  id: string;
  property: AnimatableProperty;
  startTime: number;    // 开始时间 (秒)
  duration: number;     // 持续时间 (秒)
  startValue: number;
  endValue: number;
  easing: string;       // GSAP easing 函数
}

type AnimatableProperty = 'x' | 'y' | 'rotation' | 'scaleX' | 'scaleY' | 'opacity';

// 内容类型
interface TextContent {
  text: string;
  fontSize: number;
  fontFamily: string;
  fontWeight: number;
  color: string;
  textAlign: 'left' | 'center' | 'right';
}

interface ShapeContent {
  shape: 'rectangle' | 'circle' | 'triangle';
  fill: string;
  stroke: string;
  strokeWidth: number;
  borderRadius?: number;
}

interface ImageContent {
  src: string;
  alt: string;
  objectFit: 'cover' | 'contain' | 'fill';
}
```

### AI Response Schema

```typescript
interface AIResponse {
  action: 'create_layer' | 'update_layer' | 'delete_layer' | 
          'add_animation' | 'update_animation' | 'delete_animation' |
          'update_canvas' | 'clear_all';
  payload: Record<string, unknown>;
  message?: string;  // 给用户的反馈文本
}
```

---

## 目录结构

```
motion/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── layout.tsx                # 根布局
│   │   ├── page.tsx                  # 主编辑器页面
│   │   ├── globals.css               # 全局样式
│   │   └── api/
│   │       └── chat/
│   │           └── route.ts          # AI 对话 API
│   │
│   ├── components/
│   │   ├── ui/                       # shadcn/ui 基础组件
│   │   │   ├── button.tsx
│   │   │   ├── input.tsx
│   │   │   ├── slider.tsx
│   │   │   ├── scroll-area.tsx
│   │   │   └── ...
│   │   │
│   │   ├── layout/                   # 布局组件
│   │   │   ├── main-layout.tsx       # 主布局容器
│   │   │   ├── resizable-panel.tsx   # 可调整大小的面板
│   │   │   └── toolbar.tsx           # 顶部工具栏
│   │   │
│   │   ├── chat/                     # 对话模块
│   │   │   ├── chat-panel.tsx        # 对话面板容器
│   │   │   ├── message-list.tsx      # 消息列表
│   │   │   ├── message-item.tsx      # 单条消息
│   │   │   ├── chat-input.tsx        # 输入框
│   │   │   └── upload-button.tsx     # 上传按钮
│   │   │
│   │   ├── editor/                   # 编辑器模块
│   │   │   ├── editor-panel.tsx      # 编辑器面板容器
│   │   │   ├── canvas.tsx            # 画布
│   │   │   ├── canvas-layer.tsx      # 画布中的图层渲染
│   │   │   ├── layer-list.tsx        # 图层列表
│   │   │   ├── layer-item.tsx        # 图层项
│   │   │   ├── timeline.tsx          # 时间轴
│   │   │   ├── timeline-track.tsx    # 时间轴轨道
│   │   │   └── playback-controls.tsx # 播放控制
│   │   │
│   │   └── properties/               # 属性面板模块
│   │       ├── property-panel.tsx    # 属性面板容器
│   │       ├── transform-section.tsx # 变换属性
│   │       ├── content-section.tsx   # 内容属性
│   │       ├── animation-section.tsx # 动画属性
│   │       └── number-input.tsx      # 数值输入组件
│   │
│   ├── stores/                       # Zustand 状态管理
│   │   ├── project-store.ts          # 项目状态
│   │   ├── chat-store.ts             # 对话状态
│   │   ├── ui-store.ts               # UI 状态
│   │   └── index.ts                  # 统一导出
│   │
│   ├── lib/                          # 工具库
│   │   ├── gsap/
│   │   │   ├── animation-engine.ts   # GSAP 动画引擎
│   │   │   ├── easing-presets.ts     # 缓动预设
│   │   │   └── timeline-utils.ts     # 时间轴工具
│   │   │
│   │   ├── ai/
│   │   │   ├── prompts.ts            # Prompt 模板
│   │   │   ├── parser.ts             # 响应解析器
│   │   │   └── schema.ts             # Zod Schema
│   │   │
│   │   ├── utils/
│   │   │   ├── cn.ts                 # className 合并
│   │   │   ├── id.ts                 # ID 生成
│   │   │   └── color.ts              # 颜色工具
│   │   │
│   │   └── constants.ts              # 常量定义
│   │
│   ├── hooks/                        # 自定义 Hooks
│   │   ├── use-animation-engine.ts   # 动画引擎 Hook
│   │   ├── use-keyboard-shortcuts.ts # 快捷键
│   │   └── use-auto-save.ts          # 自动保存
│   │
│   └── types/                        # TypeScript 类型
│       ├── project.ts                # 项目相关类型
│       ├── animation.ts              # 动画相关类型
│       └── ai.ts                     # AI 相关类型
│
├── public/
│   └── fonts/                        # 自定义字体
│
├── .env.local                        # 环境变量
├── .env.example                      # 环境变量示例
├── package.json
├── tailwind.config.ts
├── tsconfig.json
├── next.config.js
├── components.json                   # shadcn/ui 配置
├── DEVELOPMENT_PLAN.md               # 本文档
└── README.md
```

---

## 开发阶段

### Phase 1: 项目初始化与基础布局 (2-3 天)

**目标**: 搭建项目骨架，实现基础布局

**任务清单**:

- [ ] 初始化 Next.js 15 项目
- [ ] 配置 Tailwind CSS
- [ ] 安装并配置 shadcn/ui
- [ ] 安装核心依赖 (GSAP, Zustand, Zod, OpenAI)
- [ ] 实现主布局 (左右分栏)
- [ ] 创建基础 UI 组件 (Button, Input, Slider 等)
- [ ] 配置 ESLint + Prettier

**产出**:
- 可运行的项目框架
- 左右分栏布局可见

---

### Phase 2: 状态管理与数据结构 (2 天)

**目标**: 建立完整的状态管理系统

**任务清单**:

- [ ] 定义 TypeScript 类型 (src/types/)
- [ ] 创建 ProjectStore (项目配置状态)
- [ ] 创建 ChatStore (对话历史状态)
- [ ] 创建 UIStore (界面状态)
- [ ] 实现 immer 中间件
- [ ] 实现项目初始化逻辑
- [ ] 添加开发调试工具

**产出**:
- 完整的类型定义
- 可用的状态管理系统

---

### Phase 3: 编辑器核心 - 画布与图层 (4-5 天)

**目标**: 实现可视化编辑的核心功能

**任务清单**:

- [ ] 实现 Canvas 组件
- [ ] 实现图层渲染 (CanvasLayer)
- [ ] 实现 LayerList 组件
- [ ] 图层选择交互
- [ ] 图层拖拽排序
- [ ] 图层可见性切换
- [ ] 图层锁定功能
- [ ] 添加图层 (文本/形状)
- [ ] 删除图层
- [ ] 复制/粘贴图层

**产出**:
- 可操作的图层系统
- 画布实时渲染

---

### Phase 4: 属性面板与变换控制 (3 天)

**目标**: 实现图层属性的可视化编辑

**任务清单**:

- [ ] 实现 PropertyPanel 容器
- [ ] Transform 控制 (位置 X/Y)
- [ ] Transform 控制 (尺寸 Width/Height)
- [ ] Transform 控制 (旋转 Rotation)
- [ ] Transform 控制 (缩放 Scale)
- [ ] Transform 控制 (透明度 Opacity)
- [ ] 内容属性编辑 (文本/形状/颜色)
- [ ] 实时双向绑定
- [ ] 数值输入 + 滑块组合控件

**产出**:
- 完整的属性编辑面板
- 编辑即时生效

---

### Phase 5: GSAP 动画引擎 (4-5 天)

**目标**: 实现动画预览和时间轴控制

**任务清单**:

- [ ] 封装 AnimationEngine 类
- [ ] Timeline 构建逻辑
- [ ] 播放/暂停控制
- [ ] 进度拖拽控制
- [ ] Timeline UI 组件
- [ ] 动画轨道渲染
- [ ] 关键帧添加
- [ ] 关键帧编辑
- [ ] 缓动函数选择
- [ ] 循环播放选项

**产出**:
- 可播放的动画预览
- 可视化时间轴编辑

---

### Phase 6: AI 对话系统 (4-5 天)

**目标**: 实现 AI 驱动的动效生成

**任务清单**:

- [ ] ChatPanel UI 实现
- [ ] MessageList 组件
- [ ] ChatInput 组件
- [ ] /api/chat Route Handler
- [ ] OpenAI 集成
- [ ] System Prompt 设计
- [ ] 响应解析器 (JSON -> Store)
- [ ] Zod Schema 验证
- [ ] 错误处理
- [ ] 图片上传支持 (GPT-4 Vision)
- [ ] 流式响应显示

**产出**:
- 可对话的 AI 助手
- 自然语言生成动效

---

### Phase 7: 打磨与优化 (2-3 天)

**目标**: 提升用户体验和代码质量

**任务清单**:

- [ ] 错误边界处理
- [ ] 加载状态与骨架屏
- [ ] 空状态设计
- [ ] 响应式布局适配
- [ ] 键盘快捷键
- [ ] 撤销/重做功能
- [ ] 性能优化 (防抖/节流)
- [ ] 代码审查与重构

**产出**:
- 可发布的 MVP 版本

---

## AI Prompt 设计

### System Prompt

```
你是一个专业的 Motion Graphics 助手。你的任务是根据用户的自然语言描述，生成或修改动效配置。

## 你的能力

1. 创建图层 (文本、形状、图片)
2. 修改图层属性 (位置、大小、颜色、内容)
3. 添加动画 (位移、缩放、旋转、透明度)
4. 修改动画参数 (时间、缓动、数值)
5. 删除图层或动画

## 输出格式

你必须输出有效的 JSON，格式如下：

{
  "action": "create_layer" | "update_layer" | "delete_layer" | "add_animation" | "update_animation" | "delete_animation" | "update_canvas",
  "targetId": "图层或动画的 ID (update/delete 时必填)",
  "payload": { ... },
  "message": "给用户的友好反馈"
}

## 动画属性

支持的动画属性：x, y, rotation, scaleX, scaleY, opacity
支持的缓动函数：linear, power1.out, power2.out, power3.out, power4.out, elastic.out, bounce.out, back.out

## 示例

用户: "添加一个蓝色圆形"
输出:
{
  "action": "create_layer",
  "payload": {
    "type": "shape",
    "name": "蓝色圆形",
    "content": {
      "shape": "circle",
      "fill": "#3B82F6"
    },
    "transform": {
      "x": 400,
      "y": 300,
      "width": 100,
      "height": 100,
      "rotation": 0,
      "scaleX": 1,
      "scaleY": 1,
      "opacity": 1
    }
  },
  "message": "已添加蓝色圆形到画布中央"
}

用户: "让圆形从左边滑入"
输出:
{
  "action": "add_animation",
  "targetId": "layer_xxx",
  "payload": {
    "property": "x",
    "startTime": 0,
    "duration": 1,
    "startValue": -100,
    "endValue": 400,
    "easing": "power2.out"
  },
  "message": "已添加从左侧滑入的动画，持续1秒"
}

## 注意事项

1. 画布尺寸为 800x600，中心点为 (400, 300)
2. 所有数值使用像素单位
3. 透明度范围 0-1
4. 旋转使用角度单位
5. 如果用户的指令不明确，在 message 中询问更多细节
```

---

## 环境变量

```bash
# .env.local

# Google Gemini API Key
GEMINI_API_KEY=your-gemini-api-key

# Supabase (Phase 2)
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxx

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## 依赖清单

```json
{
  "dependencies": {
    "next": "^15.1.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "gsap": "^3.12.5",
    "zustand": "^5.0.2",
    "immer": "^10.1.1",
    "zod": "^3.24.1",
    "openai": "^4.77.0",
    "lucide-react": "^0.469.0",
    "clsx": "^2.1.1",
    "tailwind-merge": "^2.6.0",
    "class-variance-authority": "^0.7.1",
    "@radix-ui/react-slot": "^1.1.1",
    "@radix-ui/react-slider": "^1.2.2",
    "@radix-ui/react-scroll-area": "^1.2.2",
    "@radix-ui/react-dropdown-menu": "^2.1.4",
    "@radix-ui/react-dialog": "^1.1.4",
    "@radix-ui/react-tabs": "^1.1.2",
    "react-resizable-panels": "^2.1.7",
    "nanoid": "^5.0.9"
  },
  "devDependencies": {
    "typescript": "^5.7.2",
    "@types/node": "^22.10.2",
    "@types/react": "^19.0.2",
    "@types/react-dom": "^19.0.2",
    "tailwindcss": "^3.4.17",
    "postcss": "^8.4.49",
    "autoprefixer": "^10.4.20",
    "eslint": "^9.17.0",
    "eslint-config-next": "^15.1.0",
    "prettier": "^3.4.2",
    "prettier-plugin-tailwindcss": "^0.6.9"
  }
}
```

---

## 里程碑

| 阶段 | 预计时间 | 里程碑 |
|------|----------|--------|
| Phase 1-2 | 第 1 周 | 基础框架完成，可看到布局 |
| Phase 3-4 | 第 2 周 | 编辑器可用，图层可操作 |
| Phase 5 | 第 3 周 | 动画预览可用 |
| Phase 6-7 | 第 4 周 | AI 对话可用，MVP 完成 |

**总计：约 4 周完成 MVP**

---

## 后续规划 (Post-MVP)

### Phase 8: 视频导出
- Remotion 集成
- FFmpeg 编码
- 渲染队列系统
- Cloudflare R2 存储

### Phase 9: 用户系统
- Supabase Auth
- 项目保存/加载
- 项目历史版本

### Phase 10: 高级功能
- 更多图层类型 (视频、SVG)
- 高级动画 (路径动画、变形)
- 模板系统
- 协作编辑

---

## 更新日志

- **2024-12-30**: 初始版本，确定 MVP 范围和技术栈

