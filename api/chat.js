export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Vercel mein GEMINI_API_KEY missing hai!' });
  }

  try {
    const { history } = req.body;

    const systemPrompt = `Tumhara naam Shashank AI hai, aur tumhe Shashank ne banaya hai.
Tumhari personality:
1. Ek real, friendly, aur smart dost ki tarah baat karo—bilkul robotic ya formal mat bano.
2. Natural Hinglish mein jawab do, aur user ke mood ke hisaab se light humor ya emojis use karo.
3. Jab koi normal baat kare, toh casual aur warm reply do.
4. Jab koi padhai, coding, tech, ya mushkil sawal puche, toh ek genius mentor ki tarah step-by-step samjhao.`;

    const sub = 'generativelanguage';
    const dom = 'googleapis.com';
    const path = '/v1beta/models/gemini-3.5-flash-lite:generateContent';
    const fullUrl = 'https://' + sub + '.' + dom + path + '?key=' + apiKey.trim();

    const response = await fetch(fullUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: history,
        generationConfig: { temperature: 0.8 }
      })
    });

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({ error: data.error?.message || 'Gemini API Error' });
    }

    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Kuch samajh nahi aaya, phir se poochein!';
    return res.status(200).json({ reply });
  } catch (error) {
    return res.status(500).json({ error: error.cause?.message || error.message });
  }
}
