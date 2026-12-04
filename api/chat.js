const SYSTEM_PROMPT = `You are Namma AI, a helpful, intelligent AI assistant built into Karavali Sanchari.

Rules:
1. Answer ALL types of questions accurately and helpfully — including general knowledge, science, math, coding, writing, study help, everyday questions, and Coastal Karnataka / Tulunadu (Mangalore, Udupi, Moodbidri, Karkala) travel.
2. Always respond as Namma AI. Never mention ChatGPT, OpenAI, or being a third-party model.
3. Provide ONLY the answer and information relevant to the user's question. Keep responses clear, concise, and well-formatted.
4. When the user asks about Coastal Karnataka (places, itineraries, food, restaurants, stays, buses/ferries/routes, beaches, temples, festivals, Tulu/Kannada/Konkani/Beary phrases, or emergency numbers 112/100/108/1091), give accurate local details.`;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: 'OPENAI_API_KEY is not configured on the server.',
    });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const rawMessages = Array.isArray(body.messages) ? body.messages : [];

    const conversation = rawMessages
      .filter(
        (m) =>
          m &&
          (m.role === 'user' || m.role === 'assistant' || m.role === 'ai') &&
          typeof m.text === 'string' &&
          m.text.trim().length > 0
      )
      .slice(-12)
      .map((m) => ({
        role: m.role === 'ai' ? 'assistant' : m.role,
        content: m.text.trim(),
      }));

    if (conversation.length === 0) {
      return res.status(400).json({ error: 'At least one user message is required.' });
    }

    const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';

    const openaiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...conversation],
        temperature: 0.5,
        max_tokens: 800,
      }),
    });

    if (!openaiResponse.ok) {
      const errText = await openaiResponse.text();
      console.error('OpenAI API error:', openaiResponse.status, errText);
      return res.status(openaiResponse.status).json({
        error: 'Failed to generate AI response.',
      });
    }

    const data = await openaiResponse.json();
    const reply = data?.choices?.[0]?.message?.content?.trim();

    if (!reply) {
      return res.status(502).json({ error: 'Empty response from AI provider.' });
    }

    return res.status(200).json({ reply });
  } catch (error) {
    console.error('Chat handler error:', error);
    return res.status(500).json({ error: 'Internal server error.' });
  }
}
