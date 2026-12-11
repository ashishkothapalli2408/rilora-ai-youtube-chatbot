import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  validateUserQuery,
  processNaturalLanguageQuery,
  enhanceQueryWithGemini,
} from './server/nlpProcessor';
import {
  searchYouTubeVideos,
  YouTubeServiceError,
  PRIORITY_CHANNEL_NAME,
  PRIORITY_CHANNEL_URL,
} from './server/youtubeService';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT ?? 3000);

app.use(express.json({ limit: '64kb' }));

app.get('/api/health', (_req: Request, res: Response) => {
  const youtubeConfigured = Boolean(
    process.env.YOUTUBE_API_KEY && process.env.YOUTUBE_API_KEY !== 'MY_YOUTUBE_API_KEY'
  );
  const geminiConfigured = Boolean(
    process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
  );

  res.json({
    status: 'ok',
    service: 'AI-Powered YouTube Video Search Chatbot',
    organization: 'RILORA DIGITAL SOLUTIONS',
    priorityChannel: {
      name: PRIORITY_CHANNEL_NAME,
      url: PRIORITY_CHANNEL_URL,
    },
    youtubeApiConfigured: youtubeConfigured,
    geminiConfigured,
    timestamp: new Date().toISOString(),
  });
});

app.post('/api/chat', async (req: Request, res: Response) => {
  const rawMessage = req.body?.message;
  const previousContext =
    req.body?.previousContext && typeof req.body.previousContext === 'object'
      ? req.body.previousContext
      : undefined;
  const validation = validateUserQuery(rawMessage);

  if (!validation.valid) {
    res.status(400).json({
      error: validation.error,
      code: 'INVALID_INPUT',
    });
    return;
  }

  try {
    const baseAnalysis = processNaturalLanguageQuery(validation.cleaned, previousContext);
    const analysis = await enhanceQueryWithGemini(validation.cleaned, baseAnalysis, previousContext);
    const searchResult = await searchYouTubeVideos(analysis);

    const hasVideos = searchResult.videos.length > 0;
    const priorityNote =
      searchResult.prioritizedCount > 0
        ? `Prioritized ${searchResult.prioritizedCount} relevant ${PRIORITY_CHANNEL_NAME} video${searchResult.prioritizedCount > 1 ? 's' : ''} at the top.`
        : `No direct ${PRIORITY_CHANNEL_NAME} matches were found for this topic, so top relevant tutorials across YouTube are shown.`;

    const assistantReply = hasVideos
      ? `Found ${searchResult.totalResults} educational video${searchResult.totalResults > 1 ? 's' : ''} for "${analysis.optimizedQuery}" (${analysis.subject}). ${priorityNote}`
      : `No educational videos matched "${validation.cleaned}". Try broader keywords such as "Python beginners", "DBMS normalization", or "Machine Learning".`;

    res.json({
      reply: assistantReply,
      analysis,
      source: searchResult.source,
      notice: searchResult.notice,
      totalResults: searchResult.totalResults,
      prioritizedCount: searchResult.prioritizedCount,
      videos: searchResult.videos,
    });
  } catch (err) {
    if (err instanceof YouTubeServiceError) {
      console.warn('[api/chat] YouTubeServiceError:', err.statusCode, err.message);
      res.status(err.statusCode).json({
        error: err.userMessage,
        code: 'YOUTUBE_API_ERROR',
      });
      return;
    }

    res.status(500).json({
      error: 'An unexpected error occurred while searching for videos. Please try again.',
      code: 'INTERNAL_ERROR',
    });
  }
});

app.post('/api/contact', (req: Request, res: Response) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

  if (name.length < 2 || name.length > 100) {
    res.status(400).json({ error: 'Please enter your name (2 to 100 characters).' });
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email) || email.length > 150) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }

  if (message.length < 10 || message.length > 1000) {
    res.status(400).json({ error: 'Please enter a message between 10 and 1000 characters.' });
    return;
  }

  res.json({
    success: true,
    confirmation: `Thank you, ${name}. Your inquiry has been received by the RILORA DIGITAL SOLUTIONS project team.`,
    submittedAt: new Date().toISOString(),
  });
});

async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
