import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import { extractProfile } from './engine/extractor.js';
import { evaluateEligibility } from './engine/matcher.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const schemesPath = path.resolve(__dirname, 'data', 'schemes.json');
const schemes = JSON.parse(fs.readFileSync(schemesPath, 'utf-8'));

const DEMO_SCENARIOS = [
  {
    id: 'tn-farmer',
    title: 'Tamil Nadu Farmer',
    language: 'en',
    message: 'I am a farmer from Tamil Nadu and I own two acres of agricultural land.',
    messages: {
      en: 'I am a farmer from Tamil Nadu and I own two acres of agricultural land.',
      ta: 'நான் தமிழ்நாடு விவசாயி, எனக்கு இரண்டு ஏக்கர் சொந்த நிலம் உள்ளது.',
      ml: 'ഞാൻ തമിഴ്‌നാട്ടിലെ ഒരു കർഷകനാണ്, എനിക്ക് രണ്ട് ഏക്കർ സ്വന്തം കൃഷിഭൂമിയുണ്ട്.',
      te: 'నేను తమిళనాడుకు చెందిన రైతును, నాకు రెండు ఎకరాల సొంత వ్యవసాయ భూమి ఉంది.',
      hi: 'मैं तमिलनाडु का एक किसान हूँ और मेरे पास दो एकड़ अपनी कृषि भूमि है।',
    },
  },
  {
    id: 'kerala-student',
    title: 'Kerala Student',
    language: 'en',
    message: 'I am a college student from Kerala looking for scholarships.',
    messages: {
      en: 'I am a college student from Kerala looking for scholarships.',
      ta: 'நான் கேரளாவைச் சேர்ந்த கல்லூரி மாணவர், கல்வி உதவித்தொகை தேடுகிறேன்.',
      ml: 'ഞാൻ കേരളത്തിൽ നിന്നുള്ള ഒരു കോളേജ് വിദ്യാർത്ഥിയാണ്, സ്കോളർഷിപ്പുകൾ തിരയുന്നു.',
      te: 'నేను కేరళకు చెందిన కళాశాల విద్యార్థిని, స్కాలర్‌షిప్‌ల కోసం చూస్తున్నాను.',
      hi: 'मैं केरल का एक कॉलेज छात्र हूँ और छात्रवृत्ति की तलाश कर रहा हूँ।',
    },
  },
  {
    id: 'ap-senior',
    title: 'Andhra Pradesh Senior Citizen',
    language: 'en',
    message: 'I am a 65 year old senior citizen from Andhra Pradesh looking for pension schemes.',
    messages: {
      en: 'I am a 65 year old senior citizen from Andhra Pradesh looking for pension schemes.',
      ta: 'நான் ஆந்திர பிரதேசத்தைச் சேர்ந்த 65 வயது மூத்த குடிமகன், ஓய்வூதியத் திட்டங்களைத் தேடுகிறேன்.',
      ml: 'ഞാൻ ആന്ധ്രാപ്രദേശിൽ നിന്നുള്ള 65 വയസ്സുള്ള മുതിർന്ന പൗരനാണ്, പെൻഷൻ പദ്ധതികൾ തിരയുന്നു.',
      te: 'నేను ఆంధ్రప్రదేశ్‌కు చెందిన 65 ఏళ్ల సీనియర్ సిటిజన్‌ను, పెన్షన్ పథకాల కోసం చూస్తున్నాను.',
      hi: 'मैं आंध्र प्रदेश का 65 वर्षीय वरिष्ठ नागरिक हूँ और पेंशन योजनाओं की तलाश कर रहा हूँ।',
    },
  },
];

const analyzeRequestSchema = z.object({
  message: z.string().optional().default(''),
  language: z.enum(['en', 'ta', 'ml', 'te', 'hi']).optional().default('en'),
  currentProfile: z.record(z.string(), z.any()).optional().default({}),
  skippedFields: z.array(z.string()).optional().default([]),
});

const app = express();
const PORT = process.env.PORT || 3000;
const clientDistPath = path.resolve(__dirname, '..', 'client', 'dist');

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    aiMode: process.env.GEMINI_API_KEY ? 'gemini' : 'local-rules',
  });
});

app.get('/api/schemes', (_req, res) => {
  res.json(schemes);
});

app.get('/api/demo-scenarios', (_req, res) => {
  res.json(DEMO_SCENARIOS);
});

app.post('/api/analyze', async (req, res) => {
  const parsed = analyzeRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Invalid request payload',
      details: parsed.error.flatten(),
    });
  }

  const { message, language, currentProfile, skippedFields } = parsed.data;

  const { updatedProfile, newlyExtracted, confirmFields } = message.trim()
    ? await extractProfile(message, language, currentProfile)
    : { updatedProfile: { ...currentProfile }, newlyExtracted: {}, confirmFields: [] };

  const { matchedSchemes, excludedCount, nextQuestion } = evaluateEligibility(
    updatedProfile,
    schemes,
    skippedFields,
    language
  );

  return res.json({
    updatedProfile,
    newlyExtracted,
    confirmFields,
    nextQuestion,
    matchedSchemes,
    excludedCount,
    aiMode: process.env.GEMINI_API_KEY ? 'gemini' : 'local-rules',
  });
});

app.use(express.static(clientDistPath));

app.use((req, res, next) => {
  if (req.method === 'GET' && !req.path.startsWith('/api')) {
    return res.sendFile(path.join(clientDistPath, 'index.html'));
  }
  return next();
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server listening on http://0.0.0.0:${PORT}`);
});
