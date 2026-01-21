import { GoogleGenAI, Modality, LiveServerMessage, Blob, Type } from "@google/genai";
import { UserProfile, WorkoutPlan } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- 1. Plan Generation (Thinking Mode) ---
export const generateWorkoutPlan = async (profile: UserProfile): Promise<WorkoutPlan[]> => {
  const prompt = `
    Create a 1-day sample workout plan for a user with these stats:
    Goal: ${profile.goal}
    Level: ${profile.level}
    Method: ${profile.method}
    Schedule: ${profile.schedule}

    Return the response as a JSON object strictly matching this schema:
    [
      {
        "day": "Day 1",
        "title": "Workout Title",
        "exercises": [
          { "name": "Exercise Name", "reps": "10-12", "sets": 3, "rest": 60, "instructions": "Short tip" }
        ]
      }
    ]
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview", // Using Pro for complex reasoning
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 2048 }, // Using thinking for better planning
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              day: { type: Type.STRING },
              title: { type: Type.STRING },
              exercises: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    reps: { type: Type.STRING },
                    sets: { type: Type.INTEGER },
                    rest: { type: Type.INTEGER },
                    instructions: { type: Type.STRING },
                  }
                }
              }
            }
          }
        }
      }
    });
    
    if (response.text) {
        return JSON.parse(response.text);
    }
    throw new Error("No plan generated");
  } catch (error) {
    console.error("Plan Gen Error:", error);
    // Fallback if AI fails
    return [{
        day: "Day 1",
        title: "Introduction Workout",
        exercises: [{ name: "Jumping Jacks", reps: "30 sec", sets: 3, rest: 30, instructions: "Keep a steady pace." }]
    }];
  }
};

// --- 2. TTS for Workout Guidance ---
export const speakText = async (text: string, voiceName: string = 'Kore'): Promise<AudioBuffer | null> => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-preview-tts",
            contents: [{ parts: [{ text }] }],
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName },
                    },
                },
            },
        });

        const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (!base64Audio) return null;

        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        const audioBuffer = await decodeAudioData(
            decode(base64Audio),
            audioContext,
            24000,
            1
        );
        return audioBuffer;
    } catch (e) {
        console.error("TTS Error", e);
        return null;
    }
};


// --- 3. Motivation Video (Veo) ---
export const generateMotivationVideo = async (prompt: string): Promise<string | null> => {
    try {
        if (!window.aistudio.hasSelectedApiKey()) {
             await window.aistudio.openSelectKey();
        }
        // Re-init with potentially new key context
        const authenticatedAi = new GoogleGenAI({ apiKey: process.env.API_KEY });
        
        let operation = await authenticatedAi.models.generateVideos({
            model: 'veo-3.1-fast-generate-preview',
            prompt: prompt,
            config: {
                numberOfVideos: 1,
                resolution: '720p',
                aspectRatio: '9:16' // Mobile portrait
            }
        });

        while (!operation.done) {
            await new Promise(resolve => setTimeout(resolve, 5000));
            operation = await authenticatedAi.operations.getVideosOperation({ operation: operation });
        }

        const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
        if (downloadLink) {
            return `${downloadLink}&key=${process.env.API_KEY}`;
        }
        return null;
    } catch (e) {
        console.error("Veo Error", e);
        return null;
    }
}


// --- 4. Live API Helpers (Audio) ---

function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

function createBlob(data: Float32Array): Blob {
  const l = data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    int16[i] = data[i] * 32768;
  }
  return {
    data: encode(new Uint8Array(int16.buffer)),
    mimeType: 'audio/pcm;rate=16000',
  };
}

function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export const connectLiveSession = async (
    onAudioData: (buffer: AudioBuffer) => void, 
    onClose: () => void,
    systemInstruction: string,
    voiceName: string
) => {
    const inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({sampleRate: 16000});
    const outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({sampleRate: 24000});
    
    // Request mic access
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

    const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
            onopen: () => {
                const source = inputAudioContext.createMediaStreamSource(stream);
                const scriptProcessor = inputAudioContext.createScriptProcessor(4096, 1, 1);
                scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
                    const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                    const pcmBlob = createBlob(inputData);
                    sessionPromise.then((session) => {
                        session.sendRealtimeInput({ media: pcmBlob });
                    });
                };
                source.connect(scriptProcessor);
                scriptProcessor.connect(inputAudioContext.destination);
            },
            onmessage: async (message: LiveServerMessage) => {
                 const base64EncodedAudioString = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
                 if (base64EncodedAudioString) {
                     const audioBuffer = await decodeAudioData(
                         decode(base64EncodedAudioString),
                         outputAudioContext,
                         24000,
                         1
                     );
                     onAudioData(audioBuffer);
                 }
            },
            onclose: (e) => {
                console.log("Session closed", e);
                onClose();
            },
            onerror: (e) => {
                console.error("Session error", e);
                onClose();
            }
        },
        config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
                voiceConfig: { prebuiltVoiceConfig: { voiceName } }
            },
            systemInstruction: systemInstruction
        }
    });

    return {
        disconnect: () => {
            sessionPromise.then(s => s.close());
            inputAudioContext.close();
            outputAudioContext.close();
            stream.getTracks().forEach(t => t.stop());
        },
        sendVideoFrame: async (base64Data: string) => {
             sessionPromise.then(s => s.sendRealtimeInput({
                 media: { data: base64Data, mimeType: 'image/jpeg' }
             }));
        },
        outputAudioContext
    };
};
