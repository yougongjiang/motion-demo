# Motion Graph Editor

An AI-powered motion graphics editor that allows you to create animations through natural language conversations.

## Features

- **AI Chat Interface**: Describe what you want to create in natural language (powered by Google Gemini)
- **Visual Editor**: Real-time canvas with Remotion Player
- **Dynamic Code Generation**: AI generates React/Remotion components
- **Video Export**: Export animations as MP4 videos (Local or Lambda)
- **Property Panel**: Adjust canvas size, duration, fps

## Tech Stack

- **Frontend**: React 19, Next.js 15 (App Router)
- **Animation**: Remotion (for preview and export)
- **Styling**: Tailwind CSS, shadcn/ui
- **State Management**: Zustand + Immer
- **AI**: Google Gemini 2.0 Flash
- **Dynamic Code**: react-live + @babel/standalone

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm (recommended)
- Chrome/Chromium (for local video export)
- AWS Account (for Lambda rendering, optional)

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd motion

# Install dependencies
pnpm install

# Add your Gemini API key to .env.local
echo "GEMINI_API_KEY=your-gemini-api-key" > .env.local

# Start development server
pnpm dev
```

### Available Scripts

```bash
# Development server
pnpm dev

# Remotion Studio (for preview and debugging)
pnpm remotion:studio

# Render video locally (uses exports/ directory)
pnpm remotion:render

# Lambda setup (deploy to AWS)
pnpm lambda:setup

# Render video via Lambda
pnpm lambda:render
```

## Usage

### Creating Animations

1. Open [http://localhost:3000](http://localhost:3000)
2. Type your animation request in the chat panel:
   - "创建一个蓝色方块从左边滑入"
   - "添加一个标题文字'Hello World'并让它淡入"
   - "创建一个弹跳的红色圆球"

### Exporting Videos

#### Method 1: Local Rendering (Development)

```bash
# 1. Generate animation in the app
# 2. Click "准备导出" button
# 3. Run:
pnpm remotion:render
```

Output: `out/*.mp4`

#### Method 2: Lambda Rendering (Production)

See [Lambda Configuration](#remotion-lambda-configuration) below.

### Remotion Studio

For development and debugging:

```bash
pnpm remotion:studio
```

## Remotion Lambda Configuration

Remotion Lambda provides fast, scalable video rendering using AWS Lambda.

### Step 1: AWS Setup

1. **Create an AWS Account** at [aws.amazon.com](https://aws.amazon.com)

2. **Create IAM User** with permissions:
   - Go to [IAM Console](https://console.aws.amazon.com/iam/home#/users)
   - Create a new user with programmatic access
   - Attach the policy from [Remotion docs](https://www.remotion.dev/docs/lambda/permissions)

3. **Get Access Keys**:
   - Access Key ID
   - Secret Access Key

### Step 2: Configure Environment

Add to `.env.local`:

```env
# AWS Credentials
REMOTION_AWS_ACCESS_KEY_ID=your-access-key-id
REMOTION_AWS_SECRET_ACCESS_KEY=your-secret-access-key
REMOTION_AWS_REGION=us-east-1
```

### Step 3: Deploy Lambda

```bash
pnpm lambda:setup
```

This will:
- Create an S3 bucket for your renders
- Deploy the Lambda function
- Deploy your Remotion site

The script will output additional environment variables to add:

```env
REMOTION_FUNCTION_NAME=remotion-render-xxx
REMOTION_SERVE_URL=https://xxx.s3.us-east-1.amazonaws.com/sites/motion-graph/index.html
```

### Step 4: Render via Lambda

```bash
# Render the latest animation
pnpm lambda:render
```

Or use the API endpoint:

```bash
curl -X POST http://localhost:3000/api/render-lambda \
  -H "Content-Type: application/json" \
  -d '{"code": "...", "width": 1920, "height": 1080, "fps": 30, "duration": 5}'
```

### Lambda Costs

- Lambda: ~$0.0001 per render second
- S3: ~$0.023 per GB storage
- Data transfer: ~$0.09 per GB

Typical 5-second 1080p video: **~$0.01**

## Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── api/
│   │   ├── chat/          # AI chat API
│   │   ├── export/        # Local export API
│   │   └── render-lambda/ # Lambda render API
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── chat/              # Chat panel
│   ├── editor/            # Canvas and preview
│   ├── properties/        # Property editing & export
│   ├── remotion/          # Remotion player
│   └── ui/                # shadcn/ui components
├── lib/
│   ├── ai/                # AI prompts
│   └── motion/            # Dynamic code registry
├── remotion/              # Remotion entry point
│   ├── index.tsx
│   ├── RemotionRoot.tsx
│   └── RenderableComposition.tsx
├── stores/                # Zustand state
└── types/                 # TypeScript types

scripts/
├── render-latest.ts       # Local render script
├── lambda-setup.ts        # Lambda deployment
└── lambda-render.ts       # Lambda render script
```

## API Reference

### POST /api/chat

Generate motion graphics from natural language.

### POST /api/export

Prepare local export (saves to exports/).

### POST /api/render-lambda

Start Lambda render. Returns `jobId` for progress polling.

### GET /api/render-lambda?jobId=xxx

Get Lambda render progress.

## Troubleshooting

### "Unexpected token '<'" error

This means JSX isn't being transpiled. Make sure `@babel/standalone` is installed:

```bash
pnpm add @babel/standalone
```

### Lambda render fails

1. Check AWS credentials are correct
2. Verify Lambda function is deployed: `pnpm lambda:setup`
3. Check CloudWatch logs in AWS Console

### Video not playing

Make sure you have Chrome/Chromium installed for local rendering.

## License

MIT
