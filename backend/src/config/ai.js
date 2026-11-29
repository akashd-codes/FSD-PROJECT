
let geminiClient = null;
let geminiTtsClient = null;

const GEMINI_MODEL =
  process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
const GEMINI_TTS_MODEL =
  process.env.GEMINI_TTS_MODEL || "gemini-3.8-flash-tts";

// ==========================================
// INITIALIZE GEMINI CLIENT
// ==========================================

const getGeminiClient = async () => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is missing.");
    }

    if (geminiClient) {
      return geminiClient;
    }

    const { GoogleGenAI } = await import("@google/genai");

    geminiClient = new GoogleGenAI({
      apiKey,
    });

    return geminiClient;
  } catch (error) {
    console.error("Gemini initialization error:", error);
    throw error;
  }
};

// ==========================================
// GENERATE AI TEXT
// ==========================================

const generateText = async ({
  prompt,
  systemInstruction = "",
  maxOutputTokens = 3072,
} = {}) => {
  if (
    typeof prompt !== "string" ||
    !prompt.trim()
  ) {
    throw new Error("A valid AI prompt is required.");
  }

  const startedAt = Date.now();

  try {
    const ai = await getGeminiClient();

    console.log(`Gemini request started: ${GEMINI_MODEL}`);

    const response = await ai.interactions.create({
      model: GEMINI_MODEL,

      input: prompt.trim(),

      ...(systemInstruction.trim()
        ? {
            system_instruction: systemInstruction.trim(),
          }
        : {}),

      generation_config: {
        thinking_level: "minimal",
        max_output_tokens: Math.min(maxOutputTokens, 4096),
      },

      store: false,
    });

    const outputText = response.output_text?.trim();

    const latency = Date.now() - startedAt;

    console.log(
      `Gemini completed in ${(latency / 1000).toFixed(2)} seconds`
    );

    if (!outputText) {
      throw new Error("Gemini returned an empty response.");
    }

    return {
      success: true,
      text: outputText,
      model: GEMINI_MODEL,
      latencyMs: latency,
      usage: response.usage || null,
    };

  } catch (error) {
    const latency = Date.now() - startedAt;

    console.error("Gemini generation failed:", {
      message: error.message,
      status: error.status,
      latencyMs: latency,
    });

    if (error.status === 429) {
      throw new Error(
        "Gemini usage limit reached. Please try again later."
      );
    }

    if (error.status === 401 || error.status === 403) {
      throw new Error(
        "Gemini authentication failed. Check your API key."
      );
    }

    throw new Error(
      error.message || "Gemini generation failed."
    );
  }
};

// ==========================================
// GENERATE SPEECH AUDIO
// ==========================================

const generateSpeech = async ({ text, voice } = {}) => {
  if (typeof text !== "string" || !text.trim()) {
    throw new Error("A valid speech transcript is required.");
  }

  if (typeof voice !== "string" || !voice.trim()) {
    throw new Error("A valid speech voice is required.");
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing.");
  }

  if (!geminiTtsClient) {
    const { GoogleGenAI } = await import("@google/genai");
    geminiTtsClient = new GoogleGenAI({
      apiKey,
      httpOptions: { apiVersion: "v1beta" },
    });
  }

  const response = await geminiTtsClient.interactions.create({
    model: GEMINI_TTS_MODEL,
    input: [
      {
        type: "user_input",
        content: [
          {
            type: "text",
            text: text.trim(),
            annotations: [
              {
                type: "speech_metadata",
                style: "Clear, calm, friendly educational narration.",
              },
            ],
          },
        ],
      },
    ],
    response_format: { type: "audio" },
    generation_config: {
      speech_config: [{ voice: voice.trim() }],
    },
    store: false,
  });

  const audio = response.output_audio?.data;
  if (typeof audio !== "string" || !audio) {
    throw new Error("Gemini did not return speech audio.");
  }

  return {
    audio,
    mimeType: "audio/wav",
    model: GEMINI_TTS_MODEL,
  };
};

// ==========================================
// EXPORT
// ==========================================

module.exports = {
  getGeminiClient,
  generateText,
  generateSpeech,
  GEMINI_MODEL,
  GEMINI_TTS_MODEL,
};
