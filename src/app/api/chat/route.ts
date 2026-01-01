import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import {
  MOTION_GRAPH_SYSTEM_PROMPT,
  createUserPrompt,
  parseAIResponse,
} from '@/lib/ai/prompts';

interface ChatRequestBody {
  message: string;
  canvasWidth?: number;
  canvasHeight?: number;
  duration?: number;
  fps?: number;
  image?: string; // Base64 encoded image
}

export async function POST(request: NextRequest) {
  try {
    const body: ChatRequestBody = await request.json();
    const {
      message,
      canvasWidth = 400,
      canvasHeight = 300,
      duration = 5,
      fps = 30,
      image,
    } = body;

    if (!message) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;

    // Check if Gemini API key is configured
    if (!apiKey) {
      // Return a mock response for development
      return NextResponse.json(mockResponse(message, canvasWidth, canvasHeight));
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.0-flash',
      generationConfig: {
        temperature: 0.8,
        maxOutputTokens: 4096,
      },
    });

    const userPrompt = createUserPrompt(message, {
      canvasWidth,
      canvasHeight,
      duration,
      fps,
    });

    const fullPrompt = `${MOTION_GRAPH_SYSTEM_PROMPT}\n\n${userPrompt}`;

    // Build content parts
    const contentParts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];

    // Add image if provided
    if (image) {
      // Extract base64 data (remove data:image/xxx;base64, prefix if present)
      const base64Data = image.replace(/^data:image\/\w+;base64,/, '');
      contentParts.push({
        inlineData: {
          mimeType: 'image/png',
          data: base64Data,
        },
      });
    }

    contentParts.push({ text: fullPrompt });

    const result = await model.generateContent(contentParts);
    const response = result.response;
    const content = response.text();

    if (!content) {
      throw new Error('No response from Gemini');
    }

    // Parse the AI response
    const parsed = parseAIResponse(content);

    if (!parsed) {
      // Return the raw response if parsing fails
      return NextResponse.json({
        success: false,
        message: '无法解析 AI 响应，请重试',
        rawResponse: content,
      });
    }

    return NextResponse.json({
      success: true,
      code: parsed.code,
      width: parsed.width,
      height: parsed.height,
      message: '动画已生成！',
    });
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      {
        success: false,
        message: '处理请求时出现错误，请稍后重试',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

// Mock response for development without API key
function mockResponse(
  message: string,
  width: number,
  height: number
): {
  success: boolean;
  code: string;
  width: number;
  height: number;
  message: string;
} {
  const lowerMessage = message.toLowerCase();

  // Default animation
  let code = `const DefaultAnimation = ({item}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const opacity = interpolate(frame, [0, fps * 0.5], [0, 1], { extrapolateRight: 'clamp' });
  
  return (
    <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#1a1a2e' }}>
      <div style={{
        fontSize: Math.min(item.width, item.height) * 0.08,
        color: '#FFFFFF',
        opacity,
        textAlign: 'center',
      }}>
        请描述你想要的动画效果
      </div>
    </AbsoluteFill>
  );
};`;
  let responseMessage = '已生成默认动画';

  // Check for specific patterns
  if (lowerMessage.includes('倒计时') || lowerMessage.includes('countdown')) {
    code = `const Countdown = ({item}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const secondsRemaining = Math.max(0, 10 - Math.floor(frame / fps));
  const frameInSecond = frame % fps;
  const scale = spring({ frame: frameInSecond, fps, config: { damping: 15, stiffness: 100 } });
  
  return (
    <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#1a1a2e' }}>
      <div style={{
        fontSize: Math.min(item.width, item.height) * 0.4,
        fontWeight: 'bold',
        color: '#3B82F6',
        transform: \`scale(\${0.8 + scale * 0.2})\`,
        textShadow: '0 4px 20px rgba(59, 130, 246, 0.5)',
      }}>
        {secondsRemaining}
      </div>
    </AbsoluteFill>
  );
};`;
    responseMessage = '已生成倒计时动画！';
  } else if (lowerMessage.includes('文字') || lowerMessage.includes('标题') || lowerMessage.includes('text') || lowerMessage.includes('title')) {
    // Extract text from quotes
    const textMatch = message.match(/['""']([^'""']+)['""']/);
    const text = textMatch ? textMatch[1] : 'Hello World';
    
    code = `const TextAnimation = ({item}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const opacity = interpolate(frame, [0, fps * 0.5], [0, 1], { extrapolateRight: 'clamp' });
  const y = interpolate(frame, [0, fps * 0.5], [30, 0], { extrapolateRight: 'clamp' });
  const scale = spring({ frame, fps, config: { damping: 15 } });
  
  return (
    <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#1a1a2e' }}>
      <div style={{
        fontSize: Math.min(item.width, item.height) * 0.12,
        fontWeight: 'bold',
        color: '#FFFFFF',
        opacity,
        transform: \`translateY(\${y}px) scale(\${scale})\`,
      }}>
        ${text}
      </div>
    </AbsoluteFill>
  );
};`;
    responseMessage = `已生成文字动画："${text}"`;
  } else if (lowerMessage.includes('圆') || lowerMessage.includes('circle')) {
    const color = lowerMessage.includes('蓝') ? '#3B82F6' :
                  lowerMessage.includes('红') ? '#EF4444' :
                  lowerMessage.includes('绿') ? '#22C55E' : '#A855F7';
    
    code = `const CircleAnimation = ({item}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const size = Math.min(item.width, item.height) * 0.3;
  const scale = spring({ frame, fps, config: { damping: 12, stiffness: 100 } });
  const rotation = interpolate(frame, [0, fps * 3], [0, 360]);
  
  return (
    <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#1a1a2e' }}>
      <div style={{
        width: size,
        height: size,
        borderRadius: '50%',
        backgroundColor: '${color}',
        transform: \`scale(\${scale}) rotate(\${rotation}deg)\`,
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
      }} />
    </AbsoluteFill>
  );
};`;
    responseMessage = '已生成圆形动画！';
  } else if (lowerMessage.includes('方块') || lowerMessage.includes('矩形') || lowerMessage.includes('rectangle') || lowerMessage.includes('square')) {
    const color = lowerMessage.includes('蓝') ? '#3B82F6' :
                  lowerMessage.includes('红') ? '#EF4444' :
                  lowerMessage.includes('绿') ? '#22C55E' : '#3B82F6';
    
    code = `const SquareAnimation = ({item}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const size = Math.min(item.width, item.height) * 0.25;
  const scale = spring({ frame, fps, config: { damping: 15 } });
  const x = interpolate(frame, [0, fps], [-item.width / 2, 0], { extrapolateRight: 'clamp' });
  
  return (
    <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#1a1a2e' }}>
      <div style={{
        width: size,
        height: size,
        borderRadius: 12,
        backgroundColor: '${color}',
        transform: \`translateX(\${x}px) scale(\${scale})\`,
        boxShadow: '0 8px 32px rgba(59, 130, 246, 0.3)',
      }} />
    </AbsoluteFill>
  );
};`;
    responseMessage = '已生成方块动画！';
  } else if (lowerMessage.includes('弹跳') || lowerMessage.includes('bounce')) {
    code = `const BouncingBall = ({item}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const size = Math.min(item.width, item.height) * 0.15;
  
  // Bouncing motion using sine wave
  const bounce = Math.abs(Math.sin(frame / 15)) * item.height * 0.3;
  const squash = 1 - Math.abs(Math.sin(frame / 15)) * 0.3;
  
  return (
    <AbsoluteFill style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', backgroundColor: '#1a1a2e', paddingBottom: 50 }}>
      <div style={{
        width: size,
        height: size,
        borderRadius: '50%',
        backgroundColor: '#EF4444',
        transform: \`translateY(-\${bounce}px) scaleX(\${1 + (1 - squash) * 0.3}) scaleY(\${squash})\`,
        boxShadow: '0 4px 20px rgba(239, 68, 68, 0.5)',
      }} />
    </AbsoluteFill>
  );
};`;
    responseMessage = '已生成弹跳动画！';
  } else if (lowerMessage.includes('加载') || lowerMessage.includes('loading') || lowerMessage.includes('spinner')) {
    code = `const LoadingSpinner = ({item}) => {
  const frame = useCurrentFrame();
  const size = Math.min(item.width, item.height) * 0.2;
  const rotation = frame * 6;
  
  return (
    <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#1a1a2e' }}>
      <div style={{
        width: size,
        height: size,
        border: \`\${size * 0.1}px solid rgba(255, 255, 255, 0.2)\`,
        borderTopColor: '#3B82F6',
        borderRadius: '50%',
        transform: \`rotate(\${rotation}deg)\`,
      }} />
    </AbsoluteFill>
  );
};`;
    responseMessage = '已生成加载动画！';
  }

  return {
    success: true,
    code,
    width,
    height,
    message: responseMessage,
  };
}
