
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Modality, LiveServerMessage } from '@google/genai';

interface LiveAssistantProps {
  isOpen: boolean;
  onClose: () => void;
}

const LiveAssistant: React.FC<LiveAssistantProps> = ({ isOpen, onClose }) => {
  const [status, setStatus] = useState<'idle' | 'connecting' | 'active'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const sessionRef = useRef<any>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const decodeBase64 = (base64: string) => {
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  };

  const decodeAudioData = async (data: Uint8Array, ctx: AudioContext): Promise<AudioBuffer> => {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length;
    const buffer = ctx.createBuffer(1, frameCount, 24000);
    const channelData = buffer.getChannelData(0);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i] / 32768.0;
    }
    return buffer;
  };

  const createPcmBlob = (data: Float32Array): { data: string; mimeType: string } => {
    const int16 = new Int16Array(data.length);
    for (let i = 0; i < data.length; i++) {
      int16[i] = data[i] * 32768;
    }
    const binary = String.fromCharCode(...new Uint8Array(int16.buffer));
    return {
      data: btoa(binary),
      mimeType: 'audio/pcm;rate=16000',
    };
  };

  const startSession = async () => {
    try {
      setErrorMessage(null);
      setStatus('connecting');
      const ai = new GoogleGenAI({ apiKey: (process.env as any).API_KEY });
      
      // Initialize AudioContext
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      
      // Request Microphone Access
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (micError: any) {
        console.error('Microphone access denied:', micError);
        if (micError.name === 'NotAllowedError' || micError.name === 'PermissionDeniedError' || micError.message?.includes('Permission dismissed')) {
          throw new Error('Microphone permission was dismissed or denied. Please enable it in your browser settings.');
        } else {
          throw new Error('Could not access microphone. Please check your hardware.');
        }
      }
      
      streamRef.current = stream;

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
          },
          systemInstruction: 'You are Facebook Neural, the advanced voice intelligence for the Facebook platform. You are helpful, conversational, and direct. Keep responses concise for voice interaction.',
        },
        callbacks: {
          onopen: () => {
            setStatus('active');
            const source = inputCtx.createMediaStreamSource(stream);
            const processor = inputCtx.createScriptProcessor(4096, 1, 1);
            processor.onaudioprocess = (e) => {
              if (isMuted) return;
              const inputData = e.inputBuffer.getChannelData(0);
              const pcmBlob = createPcmBlob(inputData);
              sessionPromise.then(session => session.sendRealtimeInput({ media: pcmBlob }));
            };
            source.connect(processor);
            processor.connect(inputCtx.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (base64Audio && audioContextRef.current) {
              const ctx = audioContextRef.current;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              const audioBuffer = await decodeAudioData(decodeBase64(base64Audio), ctx);
              const source = ctx.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(ctx.destination);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              sourcesRef.current.add(source);
              source.onended = () => sourcesRef.current.delete(source);
            }
            if (message.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => s.stop());
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }
          },
          onclose: () => setStatus('idle'),
          onerror: (e) => {
            console.error('Neural Link Error:', e);
            setErrorMessage('An error occurred during the session. Please try reconnecting.');
            setStatus('idle');
          }
        }
      });

      sessionRef.current = await sessionPromise;
    } catch (err: any) {
      console.error('Failed to init Neural Link:', err);
      setErrorMessage(err.message || 'Failed to establish Neural Link.');
      setStatus('idle');
    }
  };

  const stopSession = () => {
    if (sessionRef.current) sessionRef.current.close();
    if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    if (audioContextRef.current) audioContextRef.current.close();
    setStatus('idle');
  };

  useEffect(() => {
    if (isOpen && status === 'idle' && !errorMessage) {
      startSession();
    }
    return () => {
      if (status !== 'idle') stopSession();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-xl transition-opacity" onClick={onClose} />
      
      <div className="relative w-full max-w-lg bg-white dark:bg-[#242526] rounded-3xl shadow-2xl border border-white/10 overflow-hidden animate-in zoom-in-95 duration-300">
        <div className="p-10 flex flex-col items-center text-center">
          <div className="absolute top-6 right-6">
            <button onClick={onClose} className="p-2 text-slate-400 hover:text-white transition">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>

          <div className="relative mb-12">
            <div className={`w-32 h-32 rounded-full bg-fb-500/20 flex items-center justify-center transition-all duration-700 ${status === 'active' ? 'scale-110' : 'scale-100'}`}>
              <div className={`w-24 h-24 rounded-full bg-fb-500 shadow-2xl flex items-center justify-center relative overflow-hidden`}>
                <div className={`absolute inset-0 bg-white/20 shimmer ${status === 'active' ? 'opacity-100' : 'opacity-0'}`} />
                <svg className={`w-12 h-12 text-white transition-transform ${status === 'active' ? 'scale-110 animate-pulse' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
            </div>
            {status === 'active' && (
              <div className="absolute -inset-4 border-2 border-fb-500/30 rounded-full animate-ping" />
            )}
          </div>

          <h3 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tighter mb-2">Facebook Neural</h3>
          
          {errorMessage ? (
            <div className="mb-8 p-4 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 rounded-2xl text-red-600 dark:text-red-400 text-sm font-medium">
              <p className="mb-3">{errorMessage}</p>
              <button 
                onClick={startSession}
                className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-red-700 transition"
              >
                Retry Connection
              </button>
            </div>
          ) : (
            <p className="text-slate-500 dark:text-slate-400 font-medium mb-8">
              {status === 'connecting' ? 'Calibrating frequency...' : status === 'active' ? 'Voice Link established. Say something.' : 'Ready to connect.'}
            </p>
          )}

          <div className="w-full h-24 bg-fb-50 dark:bg-fb-900/10 rounded-3xl p-4 mb-10 overflow-hidden relative">
             <div className="flex items-center justify-center h-full space-x-1">
                {[...Array(12)].map((_, i) => (
                  <div 
                    key={i} 
                    className={`w-1 bg-fb-500 rounded-full transition-all duration-150 ${status === 'active' ? 'animate-bounce' : 'h-2'}`}
                    style={{ 
                      height: status === 'active' ? `${Math.random() * 40 + 10}%` : '8px',
                      animationDelay: `${i * 0.1}s` 
                    }}
                  />
                ))}
             </div>
          </div>

          <div className="flex items-center space-x-4">
            <button 
              onClick={() => setIsMuted(!isMuted)}
              className={`p-5 rounded-full transition-all shadow-xl active:scale-95 ${isMuted ? 'bg-red-500 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-white hover:bg-slate-200'}`}
              disabled={status !== 'active'}
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              </svg>
            </button>
            <button 
              onClick={onClose}
              className="px-10 py-5 bg-fb-500 text-white rounded-full font-bold uppercase tracking-widest text-sm shadow-2xl active:scale-95 transition hover:bg-fb-600"
            >
              Close Link
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveAssistant;
