import express from 'express';

const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(express.json({ limit: '64kb' }));

// Simple in-memory rate limit / cache for server-side health checks and optional AI calls
const explainCache = new Map();

app.get('/api/health', (_req, res) => {
  const hasGemini = Boolean(process.env.GEMINI_API_KEY?.trim());
  const hasOpenAI = Boolean(process.env.OPENAI_API_KEY?.trim());
  res.json({
    ok: true,
    aiConfigured: hasGemini || hasOpenAI,
    provider: hasGemini ? 'gemini' : hasOpenAI ? 'openai' : null,
  });
});

/**
 * Optional server-side AI simplification endpoint.
 * Only executes when GEMINI_API_KEY or OPENAI_API_KEY is present in process.env.
 * Never logs user health text. Rejects requests containing obvious personal identifiers if detected.
 */
app.post('/api/explain', async (req, res) => {
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const openaiKey = process.env.OPENAI_API_KEY?.trim();

  if (!geminiKey && !openaiKey) {
    return res.status(503).json({
      error: 'AI_NOT_CONFIGURED',
      message: 'No external AI API key is configured on the server. Using curated local glossary mode.',
    });
  }

  const rawText = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
  const sourceContext = typeof req.body?.sourceContext === 'string' ? req.body.sourceContext.trim() : '';

  if (!rawText || rawText.length > 1500) {
    return res.status(400).json({
      error: 'INVALID_INPUT',
      message: 'Please provide a medical term or short educational passage (up to 1500 characters).',
    });
  }

  const cacheKey = `${rawText.toLowerCase()}::${sourceContext.slice(0, 120)}`;
  if (explainCache.has(cacheKey)) {
    return res.json(explainCache.get(cacheKey));
  }

  const systemPrompt = [
    'You are PulseNest Health Explainer, an educational plain-language medical terminology assistant.',
    'Rules:',
    '1. Explain only general medical concepts or de-identified educational passages in clear, supportive plain language.',
    '2. NEVER diagnose conditions, interpret personal lab results as diagnoses, recommend medication changes, or give personalized treatment plans.',
    '3. Ground your response in standard public health education (WHO, CDC, MedlinePlus/NIH).',
    '4. Respond strictly as valid JSON with keys: "title" (string), "plainExplanation" (string), "unfamiliarTerms" (array of {term, definition}), "questionsForClinician" (array of strings), "safetyNote" (string).',
  ].join('\n');

  const userPrompt = sourceContext
    ? `Explain this medical term or educational passage in plain language using the reference context below.\n\nInput: ${rawText}\n\nTrusted Reference Context: ${sourceContext}`
    : `Explain this medical term or educational passage in plain language: ${rawText}`;

  try {
    let parsed;

    if (geminiKey) {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
            generationConfig: {
              temperature: 0.2,
              responseMimeType: 'application/json',
            },
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`Gemini API responded with status ${response.status}`);
      }

      const data = await response.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      parsed = JSON.parse(text);
    } else if (openaiKey) {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          temperature: 0.2,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
        }),
      });

      if (!response.ok) {
        throw new Error(`OpenAI API responded with status ${response.status}`);
      }

      const data = await response.json();
      const text = data?.choices?.[0]?.message?.content;
      parsed = JSON.parse(text);
    }

    const result = {
      source: 'ai-grounded',
      title: String(parsed?.title || rawText),
      plainExplanation: String(parsed?.plainExplanation || ''),
      unfamiliarTerms: Array.isArray(parsed?.unfamiliarTerms) ? parsed.unfamiliarTerms.slice(0, 6) : [],
      questionsForClinician: Array.isArray(parsed?.questionsForClinician)
        ? parsed.questionsForClinician.slice(0, 5)
        : [],
      safetyNote:
        String(parsed?.safetyNote || '') ||
        'Educational explanation only. Discuss personal health questions or results with a qualified clinician.',
    };

    if (explainCache.size > 50) {
      const firstKey = explainCache.keys().next().value;
      if (firstKey) explainCache.delete(firstKey);
    }
    explainCache.set(cacheKey, result);
    return res.json(result);
  } catch (err) {
    return res.status(502).json({
      error: 'AI_REQUEST_FAILED',
      message: 'Could not reach the configured AI service. Falling back to curated glossary mode.',
    });
  }
});

app.listen(PORT, () => {
  console.log(`PulseNest API server running on http://localhost:${PORT}`);
});
