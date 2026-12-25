import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

// Initialize server-side Gemini client with required User-Agent header
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const aiAssistantSchema = z.object({
  message: z.string().min(2).max(1200),
  language: z.enum(['uz', 'ru', 'en']).optional().default('uz'),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        text: z.string().max(1200),
      })
    )
    .max(10)
    .optional()
    .default([]),
});

const sandboxPaymentSchema = z.object({
  planId: z.string().min(2).max(64),
  billingCycle: z.enum(['monthly', 'yearly']),
  amountUzs: z.number().positive(),
});

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'ustahub-api' });
  });

  // Real Gemini AI Assistant Endpoint (Server-Side Only)
  app.post('/api/ai/assistant', async (req, res) => {
    try {
      const parsed = aiAssistantSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: 'So‘rov ma’lumotlari noto‘g‘ri.',
          details: parsed.error.flatten(),
        });
      }

      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({
          error: 'GEMINI_API_KEY serverda sozlanmagan. Iltimos Settings > Secrets bo‘limidan kalitni qo‘shing.',
        });
      }

      const { message, language, history } = parsed.data;
      const langLabel =
        language === 'ru'
          ? 'Russian (Русский)'
          : language === 'en'
            ? 'English'
            : "Uzbek (O‘zbekcha, Latin script)";

      const systemInstruction = `You are the UstaHub AI Service Assistant for Uzbekistan's premium service marketplace.
Respond strictly in ${langLabel}.
Available categories (use EXACT slug in recommendedCategorySlug when relevant, or empty string if unclear):
- elektrik (Elektrik)
- santexnik (Santexnik)
- uy-tamirlash (Uy ta'mirlash)
- qurilish (Qurilish)
- mebel-yigish (Mebel yig'ish)
- konditsioner (Konditsioner o'rnatish)
- eshik-deraza (Eshik va deraza ta'mirlash)
- uy-tozalash (Uy tozalash)
- ofis-tozalash (Ofis tozalash)
- gilam-yuvish (Gilam yuvish)
- web-dasturlash (Web dasturlash)
- mobil-dasturlash (Mobil dasturlash)
- kompyuter-tamirlash (Kompyuter ta'mirlash)
- grafik-dizayn (Grafik dizayn)
- ui-ux-dizayn (UI/UX dizayn)
- ing-tili (Ingliz tili / IELTS)
- fotograf-video (Fotograf va Videograf)
- avtomobil (Avtomobil xizmatlari)

Strict rules:
1. Understand the customer's problem clearly and empathetically.
2. Recommend the exact right UstaHub category and what type of specialist to hire.
3. Help draft a crisp, ready-to-use booking title and detailed task description.
4. NEVER place an order on the user's behalf.
5. NEVER guarantee exact prices or verify a specific specialist's qualifications without inspection.
6. Return concise, practical advice in plain language.`;

      const contextText = history
        .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.text}`)
        .join('\n');

      const prompt = contextText
        ? `Previous context:\n${contextText}\n\nNew user message: ${message}`
        : message;

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: prompt,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'low' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              reply: {
                type: 'string',
                description: 'Helpful answer advising which specialist fits and practical next steps.',
              },
              recommendedCategorySlug: {
                type: 'string',
                description: 'Exact matching category slug from the list, or empty string.',
              },
              recommendedCategoryName: {
                type: 'string',
                description: 'Human-readable category name in the user language.',
              },
              suggestedTitle: {
                type: 'string',
                description: 'Short suggested booking title the customer can copy.',
              },
              suggestedDescription: {
                type: 'string',
                description: 'Clear 2-3 sentence booking description template.',
              },
              urgencyLevel: {
                type: 'string',
                enum: ['low', 'medium', 'high'],
              },
            },
            required: [
              'reply',
              'recommendedCategorySlug',
              'recommendedCategoryName',
              'suggestedTitle',
              'suggestedDescription',
              'urgencyLevel',
            ],
          },
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        return res.status(502).json({
          error: 'AI modelidan bo‘sh javob qaytdi. Qayta urinib ko‘ring.',
        });
      }

      const data = JSON.parse(rawText);
      return res.json(data);
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : String(error);
      console.error('Gemini API Error:', errMsg);
      const isAuth =
        errMsg.includes('PERMISSION_DENIED') ||
        errMsg.includes('API_KEY_INVALID') ||
        errMsg.includes('401') ||
        errMsg.includes('403');
      return res.status(isAuth ? 403 : 500).json({
        error: isAuth
          ? 'Gemini API kaliti yaroqsiz yoki ruxsat berilmagan. Settings > Secrets bo‘limini tekshiring.'
          : 'AI yordamchi bilan bog‘lanishda xatolik yuz berdi. Birozdan so‘ng urinib ko‘ring.',
      });
    }
  });

  // Payment Sandbox Adapter (Explicitly NEVER fakes a successful real charge)
  app.post('/api/payments/sandbox', (req, res) => {
    const parsed = sandboxPaymentSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'To‘lov so‘rovi ma’lumotlari noto‘g‘ri.' });
    }
    return res.status(202).json({
      sandbox: true,
      status: 'provider_not_connected',
      provider: 'Click / Payme / Uzum Adapter',
      planId: parsed.data.planId,
      billingCycle: parsed.data.billingCycle,
      amountUzs: parsed.data.amountUzs,
      message:
        'Haqiqiy to‘lov provayderi (Payme / Click) ulanmagan. Ushbu so‘rov faqat sandbox adapter rejimida qayd etildi va kartangizdan mablag‘ yechilmadi.',
      referenceId: `SBX-${Date.now().toString(36).toUpperCase()}`,
    });
  });

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found. Run npm run build.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`UstaHub server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
