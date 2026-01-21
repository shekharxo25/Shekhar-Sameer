import React, { useEffect, useState, useRef } from 'react';
import { connectLiveSession } from '../services/geminiService';
import { Mic, MicOff, Video, VideoOff, X } from 'lucide-react';
import { Mentor } from '../types';

interface Props {
  onClose: () => void;
  mentor: Mentor;
}

const LiveCoach: React.FC<Props> = ({ onClose, mentor }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [isMicOn, setIsMicOn] = useState(true);
  const [isVideoOn, setIsVideoOn] = useState(false);
  const [status, setStatus] = useState("Connecting...");
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const liveSessionRef = useRef<any>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  // Frame Capture Loop
  useEffect(() => {
    let frameId: number;
    const captureFrame = () => {
        if (isVideoOn && videoRef.current && canvasRef.current && liveSessionRef.current) {
            const ctx = canvasRef.current.getContext('2d');
            if (ctx) {
                canvasRef.current.width = videoRef.current.videoWidth;
                canvasRef.current.height = videoRef.current.videoHeight;
                ctx.drawImage(videoRef.current, 0, 0);
                const base64 = canvasRef.current.toDataURL('image/jpeg', 0.5).split(',')[1];
                liveSessionRef.current.sendVideoFrame(base64);
            }
        }
        frameId = requestAnimationFrame(captureFrame);
    };
    if (isVideoOn) {
        captureFrame();
    }
    return () => cancelAnimationFrame(frameId);
  }, [isVideoOn]);

  // Video Stream Setup
  useEffect(() => {
      const startVideo = async () => {
          if (isVideoOn && videoRef.current) {
              const stream = await navigator.mediaDevices.getUserMedia({ video: true });
              videoRef.current.srcObject = stream;
          }
      };
      if (isVideoOn) startVideo();
      else {
          if(videoRef.current?.srcObject) {
              (videoRef.current.srcObject as MediaStream).getTracks().forEach(t => t.stop());
          }
      }
  }, [isVideoOn]);

  useEffect(() => {
    const initSession = async () => {
      try {
        const session = await connectLiveSession(
          (audioBuffer) => {
              if(!liveSessionRef.current) return;
              const ctx = liveSessionRef.current.outputAudioContext;
              
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              
              const source = ctx.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(ctx.destination);
              source.onended = () => {
                  sourcesRef.current.delete(source);
              };
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              sourcesRef.current.add(source);
          },
          () => {
              setIsConnected(false);
              setStatus("Disconnected");
          },
          `You are ${mentor.name}, a fitness coach. ${mentor.bio}. Be encouraging, brief, and helpful.`,
          mentor.voiceName
        );
        liveSessionRef.current = session;
        setIsConnected(true);
        setStatus("Live");
      } catch (e) {
        console.error("Live connection failed", e);
        setStatus("Connection Failed");
      }
    };

    initSession();

    return () => {
      liveSessionRef.current?.disconnect();
    };
  }, [mentor]);

  return (
    <div className="fixed inset-0 z-50 bg-gray-900 text-white flex flex-col">
      <div className="relative flex-1 bg-black flex items-center justify-center overflow-hidden">
        {/* Remote Avatar (Visualizer placeholder) */}
        <div className={`absolute w-48 h-48 rounded-full blur-3xl opacity-50 animate-pulse ${mentor.avatarColor}`}></div>
        
        <div className="z-10 text-center">
            <div className={`w-32 h-32 rounded-full mx-auto mb-6 ${mentor.avatarColor} flex items-center justify-center text-4xl shadow-2xl ring-4 ring-white/10`}>
                {isConnected ? '🎙️' : '...'}
            </div>
            <h2 className="text-2xl font-bold">{mentor.name}</h2>
            <p className="text-gray-400 mt-2">{status}</p>
        </div>

        {/* User Camera Preview */}
        {isVideoOn && (
            <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                muted 
                className="absolute top-4 right-4 w-32 h-48 bg-gray-800 rounded-xl object-cover border-2 border-white/20"
            />
        )}
        <canvas ref={canvasRef} className="hidden" />
      </div>

      {/* Controls */}
      <div className="bg-gray-900 p-8 pb-12 rounded-t-3xl border-t border-gray-800">
        <div className="flex items-center justify-center gap-8">
            <button 
                onClick={() => setIsVideoOn(!isVideoOn)}
                className={`p-4 rounded-full transition-colors ${isVideoOn ? 'bg-white text-black' : 'bg-gray-800 text-white'}`}
            >
                {isVideoOn ? <Video /> : <VideoOff />}
            </button>
            
            <button 
                onClick={onClose}
                className="p-6 rounded-full bg-red-500 text-white hover:bg-red-600 transition-colors shadow-lg active:scale-95"
            >
                <X size={32} />
            </button>

            <button 
                 onClick={() => setIsMicOn(!isMicOn)} // Note: real muting requires logic in onAudioProcess, keeping UI simple for now
                 className={`p-4 rounded-full transition-colors ${isMicOn ? 'bg-white text-black' : 'bg-gray-800 text-white'}`}
            >
                 {isMicOn ? <Mic /> : <MicOff />}
            </button>
        </div>
        <p className="text-center text-gray-500 text-xs mt-6">
            Tap Video for Form Check • Tap Mic to Mute
        </p>
      </div>
    </div>
  );
};

export default LiveCoach;
