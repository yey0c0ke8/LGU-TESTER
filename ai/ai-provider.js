/* =========================
   KOS AI PROVIDER ABSTRACTION LAYER
   Routes queries to the configured AI provider
   via Vercel Serverless Function (/api/chat)
   ========================= */

window.KOS_AI = {
  endpoint: '/api/chat',

  async enhance({ query, context, mode, style, language, emotion }) {
    if (!query) return null;

    try {
      const conversation = (KOS.memory.conversation || []).slice(-6).map(entry => [
        { role: 'user', content: entry.query },
        { role: 'assistant', content: entry.response }
      ]).flat();

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 25000);

      const resp = await fetch(this.endpoint, {
        signal: controller.signal,
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query,
          context: context || null,
          mode: mode || 'general',
          conversation,
          style: style || 'citizen',
          language: language || 'english',
          emotion: emotion || 'neutral'
        })
      });

      clearTimeout(timeout);

      if (!resp.ok) return null;

      const data = await resp.json();

      if (data.error || !data.response) return null;

      return data.response;
    } catch {
      return null;
    }
  }
};
