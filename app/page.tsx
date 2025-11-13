"use client";
import { useState } from 'react';

const DEFAULT_PROMPT = `Realistic cinematic portrait of a young man, glowing tan skin, stylish modern haircut, white shirt slightly unbuttoned, moody warm lighting, blurred city background at dusk, shallow depth of field, luxury fashion photoshoot aesthetic, cinematic color grading, soft light on face, detailed skin texture, elegant composition, 2:3 aspect ratio, high resolution.`;

export default function HomePage() {
  const [prompt, setPrompt] = useState<string>(DEFAULT_PROMPT);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  const onGenerate = async () => {
    setIsLoading(true);
    setNote(null);
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt })
      });
      const data = await res.json();
      if (data?.url) {
        setImageUrl(data.url);
      }
      if (data?.note) setNote(data.note);
    } catch (e) {
      setNote('Generation failed. Showing fallback image.');
      setImageUrl(FALLBACK_URL);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container">
      <header className="header">
        <div className="brand">Cinematic Portrait Generator</div>
      </header>

      <div className="grid">
        <section className="card">
          <div className="controls">
            <input
              className="input"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe the portrait..."
            />
            <button className="button" onClick={onGenerate} disabled={isLoading}>
              {isLoading ? 'Rendering?' : 'Generate Portrait'}
            </button>
          </div>

          <div className="frame" style={{ marginTop: 16 }}>
            {imageUrl ? (
              <img className="img" src={imageUrl} alt="Cinematic portrait" />
            ) : (
              <div className="skeleton" />
            )}
            <div className="badge">2:3 ? High-res</div>
          </div>

          <p className="small" style={{ marginTop: 10 }}>
            {note ?? 'Tip: Tweak the prompt for different moods and styles.'}
          </p>
        </section>

        <aside className="card meta">
          <div>
            <div style={{ fontWeight: 600, marginBottom: 6 }}>Desired Aesthetic</div>
            <div className="small">Luxury fashion photoshoot ? Cinematic tones ? Soft, warm key light ? Elegant composition ? Shallow depth of field</div>
          </div>
          <div>
            <div style={{ fontWeight: 600, marginBottom: 6 }}>Subject</div>
            <div className="small">Young man ? Glowing tan skin ? Stylish haircut ? White shirt, slightly unbuttoned</div>
          </div>
          <div>
            <div style={{ fontWeight: 600, marginBottom: 6 }}>Background</div>
            <div className="small">Blurred city at dusk ? Moody warm ambiance</div>
          </div>
          <div>
            <div style={{ fontWeight: 600, marginBottom: 6 }}>Output</div>
            <div className="small">2:3 aspect ratio ? High resolution ? Detailed, natural skin texture</div>
          </div>
        </aside>
      </div>

      <div className="footer">Deploy-ready on Vercel. Uses OpenAI image API if available; otherwise displays a high-quality fallback photo.</div>
    </div>
  );
}

const FALLBACK_URL = 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?q=80&w=1200&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=';
