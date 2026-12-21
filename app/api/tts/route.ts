export async function POST(req: Request) {
  const { text } = await req.json();
  const apiKey = process.env.ELEVENLABS_API_KEY;

  if (!apiKey) {
    return Response.json({ error: "no ELEVENLABS_API_KEY" }, { status: 500 });
  }
  if (!text || typeof text !== "string") {
    return Response.json({ error: "no text" }, { status: 400 });
  }

  const voiceId = "pNInz6obpgDQGcFmaJgB";

  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`,
    {
      method: "POST",
      headers: {
        "xi-api-key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text,
        model_id: "eleven_turbo_v2",
        voice_settings: {
          stability: 0.45,
          similarity_boost: 0.75,
          style: 0.3,
          use_speaker_boost: true,
        },
      }),
    }
  );

  if (!res.ok) {
    const err = await res.text();
    return Response.json({ error: `elevenlabs: ${res.status} ${err}` }, { status: 500 });
  }

  const audio = await res.arrayBuffer();
  return new Response(audio, {
    headers: {
      "Content-Type": "audio/mpeg",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
