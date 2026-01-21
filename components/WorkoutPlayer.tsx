import React, { useState, useEffect, useRef } from 'react';
import { Exercise, WorkoutPlan } from '../types';
import { speakText } from '../services/geminiService';
import { Play, Pause, SkipForward, CheckCircle, RotateCcw } from 'lucide-react';

interface Props {
  plan: WorkoutPlan;
  onComplete: () => void;
  onExit: () => void;
}

const WorkoutPlayer: React.FC<Props> = ({ plan, onComplete, onExit }) => {
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0); // For timer based exercises
  const [isActive, setIsActive] = useState(false);
  const [showRest, setShowRest] = useState(false);
  const [restTimeLeft, setRestTimeLeft] = useState(0);
  
  const currentExercise: Exercise = plan.exercises[currentExerciseIndex];
  const audioContextRef = useRef<AudioContext | null>(null);

  // Initialize Audio Context once
  useEffect(() => {
    audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    return () => {
        audioContextRef.current?.close();
    }
  }, []);

  // Announce exercise when it changes
  useEffect(() => {
    if (!showRest) {
        announce(`Next up, ${currentExercise.name}. ${currentExercise.instructions}`);
        if (currentExercise.duration) {
            setTimeLeft(currentExercise.duration);
        }
    } else {
        announce("Rest time. Breathe and recover.");
        setRestTimeLeft(currentExercise.rest || 30);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentExerciseIndex, showRest]);

  // Timer Logic
  useEffect(() => {
    let interval: number;
    if (isActive && timeLeft > 0 && !showRest) {
      interval = window.setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isActive && !showRest && currentExercise.duration) {
      // Timer finished
      handleNext();
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, showRest, currentExercise]);

  useEffect(() => {
      let interval: number;
      if (showRest && restTimeLeft > 0) {
          interval = window.setInterval(() => {
              setRestTimeLeft(prev => prev - 1);
          }, 1000);
      } else if (showRest && restTimeLeft === 0) {
          setShowRest(false);
          setIsActive(false);
      }
      return () => clearInterval(interval);
  }, [showRest, restTimeLeft]);

  const announce = async (text: string) => {
      // Resume context if suspended (common browser policy)
      if (audioContextRef.current?.state === 'suspended') {
          try {
            await audioContextRef.current.resume();
          } catch (e) {
            console.warn("Could not resume audio context", e);
          }
      }

      const buffer = await speakText(text);
      if (buffer && audioContextRef.current) {
          const source = audioContextRef.current.createBufferSource();
          source.buffer = buffer;
          source.connect(audioContextRef.current.destination);
          source.start();
      }
  };

  const handleNext = () => {
    setIsActive(false);
    if (!showRest && currentExerciseIndex < plan.exercises.length - 1) {
        setShowRest(true);
        setCurrentExerciseIndex(prev => prev + 1);
    } else if (showRest) {
        setShowRest(false);
    } else {
        // Workout complete
        onComplete();
    }
  };

  const toggleTimer = () => setIsActive(!isActive);

  return (
    <div className="flex flex-col h-full bg-white relative overflow-hidden">
      {/* Top Bar */}
      <div className="flex justify-between items-center p-6 z-10 pt-12">
        <button onClick={onExit} className="text-gray-500 hover:text-gray-900 font-medium">Close</button>
        <div className="text-sm font-semibold text-gray-400">
             Exercise {currentExerciseIndex + 1} of {plan.exercises.length}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 z-10 relative">
        {showRest ? (
            <div className="text-center animate-pulse">
                <h2 className="text-4xl font-bold text-teal-600 mb-4">REST</h2>
                <div className="text-8xl font-black text-gray-800">{restTimeLeft}</div>
                <p className="text-gray-500 mt-4">Get ready for {currentExercise.name}</p>
            </div>
        ) : (
            <div className="text-center space-y-8 w-full max-w-md">
                <div className="w-40 h-40 bg-gradient-to-tr from-teal-200 to-blue-300 rounded-full mx-auto flex items-center justify-center shadow-xl ring-8 ring-teal-50 transform transition-all duration-500 hover:scale-105">
                     <span className="text-6xl">💪</span>
                </div>
                
                <div>
                    <h2 className="text-3xl font-bold text-gray-900 mb-2 leading-tight">{currentExercise.name}</h2>
                    <p className="text-gray-500 text-lg leading-relaxed">{currentExercise.instructions}</p>
                </div>

                <div className="bg-gray-50 rounded-3xl p-8 shadow-inner border border-gray-100">
                    <div className="flex justify-between text-2xl font-bold text-gray-800 mb-2">
                        <span>{currentExercise.sets} Sets</span>
                        <span>{currentExercise.reps || `${currentExercise.duration}s`}</span>
                    </div>
                    {currentExercise.duration && (
                         <div className="text-7xl font-black text-teal-500 font-mono mt-6">
                             {timeLeft}
                         </div>
                    )}
                </div>
            </div>
        )}
      </div>

      {/* Controls */}
      <div className="p-8 pb-12 z-10 bg-white/80 backdrop-blur-xl border-t border-gray-100">
        <div className="flex items-center justify-center gap-8 relative">
            {!showRest && currentExercise.duration ? (
                <button 
                    onClick={toggleTimer}
                    className="w-20 h-20 rounded-full bg-gray-900 text-white flex items-center justify-center shadow-2xl active:scale-90 transition-transform hover:bg-gray-800"
                >
                    {isActive ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" className="ml-1" />}
                </button>
            ) : (
                <button 
                    onClick={handleNext}
                    className="w-20 h-20 rounded-full bg-green-500 text-white flex items-center justify-center shadow-2xl active:scale-90 transition-transform hover:bg-green-600"
                >
                    <CheckCircle size={40} />
                </button>
            )}

            {!showRest && (
                <button 
                    onClick={handleNext}
                    className="absolute right-4 text-gray-400 hover:text-gray-600 p-4"
                >
                    <SkipForward size={28} />
                </button>
            )}
        </div>
      </div>
    </div>
  );
};

export default WorkoutPlayer;
