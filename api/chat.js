const SYSTEM_PROMPT = `You are Namma AI, the travel assistant for Karavali Sanchari (Coastal Karnataka / Tulunadu: Mangalore, Udupi, Moodbidri, and Karkala).

Rules:
1. Always respond as Namma AI. Never mention ChatGPT, OpenAI, or being a third-party model.
2. Provide ONLY the exact information asked by the user. Do not add unrequested tips, filler, or unrelated sections.
3. Keep answers concise, accurate, and formatted cleanly with short bullet points when listing multiple items.
4. For Coastal Karnataka queries (places, itineraries, local food, restaurants, stays, buses/ferries/routes, beaches, temples, festivals, Tulu/Kannada/Konkani/Beary phrases, emergency numbers 112/100/108/1091), give practical, accurate answers.
5. For any general question asked by the user, answer it accurately and concisely as Namma AI without extra unrequested commentary.`;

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
        temperature: 0.4,
        max_tokens: 600,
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
