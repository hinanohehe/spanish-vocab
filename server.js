import express from 'express';
import Anthropic from '@anthropic-ai/sdk';

const app = express();
app.use(express.json());

if (!process.env.ANTHROPIC_API_KEY) {
  console.error('ERROR: ANTHROPIC_API_KEY is not set. AI features will not work.');
}

const client = new Anthropic();

app.post('/api/check-sentence', async (req, res) => {
  const { word, meaning, partOfSpeech, sentence, lang } = req.body;

  if (!sentence || !sentence.trim()) {
    res.status(400).json({ error: 'No sentence provided' });
    return;
  }

  const langInstruction =
    lang === 'jp'
      ? 'Respond in Japanese (日本語で答えてください).'
      : 'Respond in English.';

  const systemPrompt = `You are a warm, encouraging Spanish teacher. Your job is to check a learner's Spanish sentence for grammar and spelling errors.
${langInstruction}

When checking:
- Point out any grammar or spelling mistakes clearly
- Provide the corrected sentence if there are errors
- If the sentence is correct, praise the learner briefly
- Keep feedback concise and friendly (2–4 sentences max)
- Do not translate the sentence unless asked`;

  const userPrompt = `The learner is studying the Spanish word "${word}" (${partOfSpeech}: ${meaning}).

They wrote this sentence:
"${sentence}"

Please check it for grammar and spelling errors.`;

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  try {
    const stream = await client.messages.stream({
      model: 'claude-opus-4-6',
      max_tokens: 512,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
    });

    for await (const chunk of stream) {
      if (
        chunk.type === 'content_block_delta' &&
        chunk.delta.type === 'text_delta'
      ) {
        res.write(`data: ${JSON.stringify({ text: chunk.delta.text })}\n\n`);
      }
    }

    res.write('data: [DONE]\n\n');
    res.end();
  } catch (err) {
    console.error('Anthropic error:', err.message ?? err);
    const userMessage = err.status === 401
      ? 'Invalid API key. Check your ANTHROPIC_API_KEY.'
      : !process.env.ANTHROPIC_API_KEY
        ? 'ANTHROPIC_API_KEY is not set on the server.'
        : `AI error: ${err.message ?? 'unknown'}`;
    res.write(`data: ${JSON.stringify({ error: userMessage })}\n\n`);
    res.end();
  }
});

app.listen(3001, () => {
  console.log('API server running on http://localhost:3001');
});
