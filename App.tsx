import React, { useState, useEffect } from 'react';
import { UserProfile, FitnessGoal, ExperienceLevel, TrainingMethod, AppView, Mentor, WorkoutPlan } from './types';
import { MENTORS, GRADIENTS } from './constants';
import { generateWorkoutPlan, generateMotivationVideo } from './services/geminiService';
import WorkoutPlayer from './components/WorkoutPlayer';
import LiveCoach from './components/LiveCoach';
import { 
  Home as HomeIcon, 
  Users, 
  User as UserIcon, 
  Sparkles,
  ChevronRight,
  Flame,
  Award,
  CheckCircle,
  Apple,
  X,
  Smartphone,
  Activity,
  BarChart3
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  ResponsiveContainer, 
  Tooltip 
} from 'recharts';

// --- Splash Screen ---
const SplashScreen = ({ onFinish }: { onFinish: () => void }) => {
  useEffect(() => {
    const t = setTimeout(onFinish, 2500);
    return () => clearTimeout(t);
  }, [onFinish]);

  return (
    <div className={`fixed inset-0 flex flex-col items-center justify-center bg-black animate-fade-in`}>
      <div className="w-24 h-24 bg-gray-900 rounded-3xl shadow-2xl flex items-center justify-center text-4xl mb-6 animate-bounce ring-1 ring-white/20">
        🏃
      </div>
      <h1 className="text-3xl font-bold text-white tracking-tight">JoyFit</h1>
      <p className="text-gray-400 mt-2">Fitness made simple.</p>
    </div>
  );
};

// --- Welcome / Auth Screen ---
const WelcomeScreen = ({ onLogin }: { onLogin: () => void }) => {
  const [showLoginSheet, setShowLoginSheet] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      title: "JoyFit",
      subtitle: "Unlock the full power of your health data.",
      visual: (
        <div className="relative w-full h-64 bg-gray-50 rounded-2xl flex items-center justify-center overflow-hidden">
          <div className="absolute inset-x-12 bottom-0 h-40 bg-gray-200 rounded-t-xl mx-auto shadow-xl transform translate-y-4"></div>
          <div className="absolute inset-x-20 bottom-0 h-48 bg-gray-300 rounded-t-xl mx-auto shadow-2xl z-10 flex items-end justify-center pb-8">
             <Smartphone size={64} className="text-gray-500" />
          </div>
          <div className="absolute top-12 left-12 w-16 h-24 bg-gray-900 rounded-lg shadow-lg -rotate-12 z-0"></div>
          <div className="absolute top-8 right-12 w-20 h-20 bg-gray-800 rounded-full shadow-lg z-0"></div>
        </div>
      )
    },
    {
      title: "Guidance you can trust",
      subtitle: "Achieve your goals with daily missions designed with doctors and health coaches.",
      visual: (
        <div className="relative w-full h-64 bg-green-50 rounded-2xl flex items-center justify-center overflow-hidden p-6">
           <div className="grid grid-cols-2 gap-4 w-full h-full">
              <div className="bg-white rounded-xl shadow-sm flex flex-col items-center justify-center p-2">
                 <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center mb-2">🔥</div>
                 <div className="h-2 w-12 bg-gray-100 rounded"></div>
              </div>
              <div className="bg-white rounded-xl shadow-sm flex flex-col items-center justify-center p-2 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-full bg-cover bg-center opacity-80" style={{backgroundImage: 'linear-gradient(135deg, #a5f3fc 0%, #3b82f6 100%)'}}></div>
                  <span className="relative z-10 font-bold text-white text-xs">00:42</span>
              </div>
              <div className="col-span-2 bg-white rounded-xl shadow-sm flex items-center p-3 gap-3">
                  <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 font-bold">AI</div>
                  <div className="flex-1 space-y-1">
                      <div className="h-2 w-full bg-gray-100 rounded"></div>
                      <div className="h-2 w-2/3 bg-gray-100 rounded"></div>
                  </div>
              </div>
           </div>
        </div>
      )
    },
    {
      title: "You're in control",
      subtitle: "Share a Health Report with your doctor or health coach. Control what data you share.",
      visual: (
        <div className="relative w-full h-64 bg-gray-50 rounded-2xl flex items-center justify-center overflow-hidden p-4">
           <div className="w-full h-full bg-white rounded-xl shadow-sm p-4 border border-gray-100 relative">
               <div className="flex justify-between items-center mb-6">
                  <div className="flex gap-2">
                      <div className="w-2 h-2 rounded-full bg-red-400"></div>
                      <div className="w-2 h-2 rounded-full bg-yellow-400"></div>
                      <div className="w-2 h-2 rounded-full bg-green-400"></div>
                  </div>
               </div>
               <div className="space-y-3">
                   <div className="flex items-center gap-2">
                       <Activity size={16} className="text-blue-500"/>
                       <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                           <div className="h-full w-3/4 bg-blue-500 rounded-full"></div>
                       </div>
                   </div>
                   <div className="flex items-center gap-2">
                       <BarChart3 size={16} className="text-purple-500"/>
                       <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                           <div className="h-full w-1/2 bg-purple-500 rounded-full"></div>
                       </div>
                   </div>
               </div>
               {/* Mobile mockup overlay */}
               <div className="absolute -right-4 -bottom-12 w-32 h-48 bg-black rounded-xl border-4 border-gray-800 shadow-2xl">
                   <div className="w-full h-full bg-white rounded-lg flex flex-col p-2">
                       <div className="w-full h-4 bg-gray-100 rounded mb-2"></div>
                       <div className="w-full h-16 bg-blue-50 rounded mb-2"></div>
                   </div>
               </div>
           </div>
        </div>
      )
    }
  ];

  if (showLoginSheet) {
    return (
      <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center animate-fade-in">
        <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-6 pb-12 sm:pb-6 animate-slide-up shadow-2xl">
          <div className="flex justify-between items-center mb-8">
             <h2 className="text-2xl font-bold text-gray-900">Continue with</h2>
             <button onClick={() => setShowLoginSheet(false)} className="text-gray-500 font-medium hover:text-gray-900">Cancel</button>
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider pl-1">E-mail address</label>
                <div className="relative">
                    <input 
                        type="email" 
                        placeholder="jsmith.mobbin1@gmail.com"
                        className="w-full border border-gray-300 rounded-lg px-4 py-3 text-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent placeholder-gray-400"
                        autoFocus
                    />
                    <button onClick={() => {}} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                        <X size={16} />
                    </button>
                </div>
            </div>

            <button 
                onClick={onLogin}
                className="w-full bg-black text-white rounded-full py-4 font-bold text-lg hover:bg-gray-800 transition-colors active:scale-95 shadow-lg"
            >
                Continue
            </button>

            <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-gray-200"></div>
                <span className="flex-shrink mx-4 text-gray-400 text-xs font-medium">OR</span>
                <div className="flex-grow border-t border-gray-200"></div>
            </div>

            <button 
                onClick={onLogin}
                className="w-full bg-black text-white rounded-full py-4 font-bold text-lg flex items-center justify-center gap-2 hover:bg-gray-800 transition-colors active:scale-95 shadow-lg"
            >
                <Apple size={20} fill="currentColor" /> Continue with Apple
            </button>

            <button 
                onClick={onLogin}
                className="w-full bg-white text-gray-900 border border-gray-300 rounded-full py-4 font-bold text-lg flex items-center justify-center gap-2 hover:bg-gray-50 transition-colors active:scale-95 shadow-sm"
            >
                <svg className="w-5 h-5" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                Continue with Google
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white pt-8 sm:pt-12 px-6 pb-8 justify-between">
      {/* Visual Content */}
      <div className="flex-1 flex flex-col justify-center max-w-md mx-auto w-full">
         <div className="mb-8">
            {slides[currentSlide].visual}
         </div>
         <h1 className="text-3xl font-bold text-gray-900 mb-3 leading-tight">{slides[currentSlide].title}</h1>
         <p className="text-gray-500 text-lg leading-relaxed">{slides[currentSlide].subtitle}</p>
      </div>

      {/* Footer Controls */}
      <div className="w-full max-w-md mx-auto">
          {/* Dots */}
          <div className="flex justify-center gap-2 mb-8">
             {slides.map((_, i) => (
                 <button 
                    key={i} 
                    onClick={() => setCurrentSlide(i)}
                    className={`w-2 h-2 rounded-full transition-all duration-300 ${i === currentSlide ? 'bg-black w-2' : 'bg-gray-300'}`}
                 />
             ))}
             <div className={`w-2 h-2 rounded-full bg-gray-300 ${slides.length === currentSlide ? 'hidden' : ''}`}></div>
          </div>

          <button 
             onClick={() => setShowLoginSheet(true)}
             className="w-full bg-black text-white rounded-full py-4 font-bold text-lg hover:bg-gray-800 transition-colors active:scale-95 shadow-xl"
          >
             Get started
          </button>
          <div className="h-1 w-32 bg-black rounded-full mx-auto mt-6 sm:hidden"></div>
      </div>
    </div>
  );
};

// --- Completion Screen ---
const CompletionScreen = ({ onContinue }: { onContinue: () => void }) => (
  <div className="fixed inset-0 bg-white flex flex-col items-center justify-center z-50 animate-fade-in overflow-hidden">
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
       {[...Array(20)].map((_, i) => (
          <div key={i} className={`absolute w-3 h-3 rounded-full animate-confetti`} style={{
              left: `${Math.random() * 100}%`,
              top: '-20px',
              backgroundColor: ['#FCD34D', '#F87171', '#34D399', '#60A5FA'][i % 4],
              animationDelay: `${Math.random() * 2}s`,
              animationDuration: `${2 + Math.random() * 2}s`
          }} />
       ))}
    </div>
    
    <div className="w-40 h-40 bg-green-100 rounded-full flex items-center justify-center mb-8 animate-bounce">
       <CheckCircle size={80} className="text-green-500" />
    </div>
    
    <h1 className="text-4xl font-bold text-gray-900 mb-2">Workout Complete!</h1>
    <p className="text-xl text-gray-500 mb-12">You crushed it. <span className="text-yellow-500 font-bold">+50 XP</span></p>
    
    <button 
       onClick={onContinue}
       className="w-64 bg-gray-900 text-white py-5 rounded-2xl font-bold text-xl shadow-xl hover:bg-gray-800 transition-colors active:scale-95"
    >
       Continue
    </button>
  </div>
);

// --- Onboarding ---
const Onboarding = ({ onComplete }: { onComplete: (p: UserProfile) => void }) => {
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState<Partial<UserProfile>>({
      name: "User"
  });

  const handleNext = (key: keyof UserProfile, value: any) => {
    const updated = { ...profile, [key]: value };
    setProfile(updated);
    if (step < 4) setStep(s => s + 1);
    else onComplete(updated as UserProfile);
  };

  const StepCard = ({ title, options, field }: any) => (
    <div className="p-8 h-full flex flex-col justify-center animate-slide-up pb-24">
      <div className="w-full max-w-md mx-auto">
        <h2 className="text-3xl font-bold text-gray-800 mb-8">{title}</h2>
        <div className="space-y-4">
            {options.map((opt: any) => (
            <button
                key={opt}
                onClick={() => handleNext(field, opt)}
                className="w-full p-5 text-left bg-white rounded-2xl shadow-sm border border-gray-100 hover:border-teal-400 hover:shadow-md transition-all active:scale-95 flex justify-between items-center group"
            >
                <span className="font-medium text-lg text-gray-700">{opt}</span>
                <ChevronRight className="opacity-0 group-hover:opacity-100 text-teal-500 transition-opacity" />
            </button>
            ))}
        </div>
      </div>
    </div>
  );

  const MentorSelection = () => (
    <div className="p-8 h-full flex flex-col justify-center animate-slide-up pb-24">
      <div className="w-full max-w-md mx-auto">
        <h2 className="text-3xl font-bold text-gray-800 mb-6">Pick your Coach</h2>
        <div className="space-y-4">
            {MENTORS.map((m) => (
            <button
                key={m.id}
                onClick={() => handleNext('mentorId', m.id)}
                className="w-full bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition-all active:scale-95 text-left"
            >
                <div className={`w-12 h-12 rounded-full ${m.avatarColor} flex-shrink-0`} />
                <div>
                    <h3 className="font-bold text-gray-800">{m.name}</h3>
                    <p className="text-xs text-gray-500">{m.specialty}</p>
                </div>
            </button>
            ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className={`h-full ${GRADIENTS.secondary}`}>
      {step === 0 && <StepCard title="What's your main goal?" options={Object.values(FitnessGoal)} field="goal" />}
      {step === 1 && <StepCard title="What's your level?" options={Object.values(ExperienceLevel)} field="level" />}
      {step === 2 && <StepCard title="Preferred style?" options={Object.values(TrainingMethod)} field="method" />}
      {step === 3 && <StepCard title="How often?" options={['3 Days/Week', '4 Days/Week', '5+ Days/Week']} field="schedule" />}
      {step === 4 && <MentorSelection />}
      
      {/* Progress Dots */}
      <div className="fixed bottom-10 left-0 right-0 flex justify-center gap-2">
         {[0,1,2,3,4].map(i => (
             <div key={i} className={`w-2 h-2 rounded-full transition-all ${i === step ? 'bg-gray-800 w-6' : 'bg-gray-300'}`} />
         ))}
      </div>
    </div>
  );
};

// --- Main App ---
export default function App() {
  const [view, setView] = useState<AppView>(AppView.SPLASH);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [workoutPlan, setWorkoutPlan] = useState<WorkoutPlan[] | null>(null);
  const [activeTab, setActiveTab] = useState<'home' | 'mentors' | 'profile'>('home');
  const [isGenerating, setIsGenerating] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoPrompt, setVideoPrompt] = useState('');
  const [generatingVideo, setGeneratingVideo] = useState(false);

  const activeMentor = user ? MENTORS.find(m => m.id === user.mentorId) : MENTORS[0];

  const handleLogin = () => {
      // In a real app, check if user exists. Here we go to onboarding.
      setView(AppView.ONBOARDING);
  };

  const handleOnboardingComplete = async (profile: UserProfile) => {
    setUser(profile);
    setIsGenerating(true);
    setView(AppView.DASHBOARD); // Show dashboard immediately with loading state
    // Generate initial plan
    try {
        const plan = await generateWorkoutPlan(profile);
        setWorkoutPlan(plan);
    } catch (e) {
        console.error("Failed to gen plan", e);
    }
    setIsGenerating(false);
  };

  const startWorkout = () => {
    setView(AppView.WORKOUT_PLAYER);
  };

  const handleWorkoutComplete = () => {
      setView(AppView.COMPLETION);
  };

  const handleVideoGen = async () => {
      setGeneratingVideo(true);
      const url = await generateMotivationVideo(videoPrompt || "A futuristic runner in a neon city");
      if (url) setVideoUrl(url);
      setGeneratingVideo(false);
  };

  // Router
  if (view === AppView.SPLASH) return <SplashScreen onFinish={() => setView(AppView.AUTH)} />;
  if (view === AppView.AUTH) return <WelcomeScreen onLogin={handleLogin} />;
  if (view === AppView.ONBOARDING) return <Onboarding onComplete={handleOnboardingComplete} />;
  
  if (view === AppView.WORKOUT_PLAYER && workoutPlan) {
    return (
      <WorkoutPlayer 
        plan={workoutPlan[0]} 
        onComplete={handleWorkoutComplete}
        onExit={() => setView(AppView.DASHBOARD)}
      />
    );
  }

  if (view === AppView.COMPLETION) {
      return <CompletionScreen onContinue={() => setView(AppView.DASHBOARD)} />;
  }

  if (view === AppView.LIVE_COACH && activeMentor) {
      return <LiveCoach mentor={activeMentor} onClose={() => setView(AppView.DASHBOARD)} />;
  }

  // Dashboard Shell
  return (
    <div className="flex flex-col h-dvh bg-gray-50 text-gray-900 font-sans">
        
      {/* Scrollable Content Area */}
      <div className="flex-1 overflow-y-auto pb-24">
        
        {/* Header */}
        <div className="px-6 pt-12 pb-6 bg-white rounded-b-3xl shadow-sm sticky top-0 z-10 flex justify-between items-center">
            <div>
                <h1 className="text-2xl font-bold text-gray-800">Hi, {user?.name || 'Friend'}</h1>
                <p className="text-gray-500 text-sm">Let's crush it today!</p>
            </div>
            <button
                onClick={() => setView(AppView.LIVE_COACH)}
                className={`w-12 h-12 rounded-full ${activeMentor?.avatarColor} flex items-center justify-center cursor-pointer shadow-lg hover:scale-105 transition-transform ring-2 ring-offset-2 ring-gray-100`}
            >
                <span className="text-xl">🎙️</span>
            </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'home' && (
            <div className="p-6 space-y-6">
                
                {/* Stats Row */}
                <div className="flex gap-4">
                    <div className="flex-1 bg-white p-4 rounded-2xl shadow-sm flex flex-col items-center border border-gray-100">
                        <Flame className="text-orange-500 mb-1" />
                        <span className="font-bold text-xl">3</span>
                        <span className="text-xs text-gray-400">Streak</span>
                    </div>
                    <div className="flex-1 bg-white p-4 rounded-2xl shadow-sm flex flex-col items-center border border-gray-100">
                        <Award className="text-yellow-500 mb-1" />
                        <span className="font-bold text-xl">12</span>
                        <span className="text-xs text-gray-400">XP Lvl</span>
                    </div>
                </div>

                {/* Workout Card */}
                {isGenerating || !workoutPlan ? (
                    <div className="bg-white p-8 rounded-3xl shadow-sm flex items-center justify-center h-64 border border-gray-100">
                        <div className="flex flex-col items-center">
                            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-teal-500 mb-4"></div>
                            <span className="text-gray-500 font-medium">Crafting your plan...</span>
                        </div>
                    </div>
                ) : (
                    <div className="bg-gradient-to-br from-gray-900 to-gray-800 p-6 rounded-3xl shadow-xl text-white relative overflow-hidden group">
                         <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-xl group-hover:bg-white/20 transition-all"></div>
                         
                         <h3 className="text-sm font-medium text-teal-300 mb-1 uppercase tracking-wider">Today's Session</h3>
                         <h2 className="text-3xl font-bold mb-4 leading-tight">{workoutPlan[0].title}</h2>
                         
                         <div className="flex gap-4 text-sm font-medium opacity-70 mb-8">
                             <span>~30 Mins</span>
                             <span>•</span>
                             <span>{workoutPlan[0].exercises.length} Exercises</span>
                         </div>

                         <button 
                            onClick={startWorkout}
                            className="w-full bg-white text-gray-900 py-4 rounded-xl font-bold hover:bg-teal-50 transition-colors flex items-center justify-center gap-2 shadow-lg"
                         >
                            <div className="w-0 h-0 border-t-[6px] border-t-transparent border-l-[10px] border-l-gray-900 border-b-[6px] border-b-transparent ml-1"></div>
                            Start Workout
                         </button>
                    </div>
                )}

                {/* Video Motivation */}
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                    <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2"><Sparkles size={16} className="text-purple-500"/> Visualize Success</h3>
                    {!videoUrl ? (
                         <div className="flex gap-2">
                             <input 
                                type="text" 
                                className="flex-1 bg-gray-50 rounded-xl px-4 text-sm border-none ring-1 ring-gray-200 focus:ring-purple-500 outline-none"
                                placeholder="E.g. A runner on Mars"
                                value={videoPrompt}
                                onChange={(e) => setVideoPrompt(e.target.value)}
                             />
                             <button 
                                onClick={handleVideoGen}
                                disabled={generatingVideo}
                                className="bg-purple-100 text-purple-600 px-4 py-3 rounded-xl font-bold text-sm min-w-[100px] flex items-center justify-center"
                             >
                                {generatingVideo ? (
                                    <div className="w-4 h-4 border-2 border-purple-600 border-t-transparent rounded-full animate-spin"/>
                                ) : 'Generate'}
                             </button>
                         </div>
                    ) : (
                        <video src={videoUrl} controls autoPlay loop className="w-full rounded-xl aspect-video object-cover" />
                    )}
                </div>

            </div>
        )}

        {activeTab === 'profile' && (
            <div className="p-6">
                <div className="bg-white p-6 rounded-3xl shadow-sm mb-6 border border-gray-100">
                     <h2 className="font-bold text-xl mb-6 text-gray-800">Activity</h2>
                     <div className="h-48">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={[
                                {name: 'M', val: 30}, {name: 'T', val: 45}, {name: 'W', val: 20}, 
                                {name: 'T', val: 60}, {name: 'F', val: 0}, {name: 'S', val: 90}, {name: 'S', val: 45}
                            ]}>
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9CA3AF'}} />
                                <Tooltip cursor={{fill: 'transparent'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'}} />
                                <Bar dataKey="val" fill="#2dd4bf" radius={[4,4,4,4]} />
                            </BarChart>
                        </ResponsiveContainer>
                     </div>
                </div>
                
                <div className="space-y-3">
                    <div className="bg-white p-5 rounded-2xl flex justify-between items-center shadow-sm border border-gray-100">
                        <span className="text-gray-600 font-medium">Current Goal</span>
                        <span className="font-bold text-teal-600 bg-teal-50 px-3 py-1 rounded-lg">{user?.goal}</span>
                    </div>
                    <div className="bg-white p-5 rounded-2xl flex justify-between items-center shadow-sm border border-gray-100">
                        <span className="text-gray-600 font-medium">Level</span>
                        <span className="font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-lg">{user?.level}</span>
                    </div>
                </div>
            </div>
        )}

        {activeTab === 'mentors' && (
             <div className="p-6 grid gap-4">
                 {MENTORS.map(m => (
                     <div key={m.id} className="bg-white p-6 rounded-3xl shadow-sm flex items-start gap-4 border border-gray-100">
                         <div className={`w-16 h-16 rounded-full ${m.avatarColor} flex-shrink-0 flex items-center justify-center text-2xl`}>
                            {m.id === 'm1' ? '⚡' : m.id === 'm2' ? '🧘‍♀️' : '🏋️'}
                         </div>
                         <div className="flex-1">
                             <h3 className="font-bold text-lg text-gray-900">{m.name}</h3>
                             <p className="text-xs text-teal-600 uppercase font-bold tracking-wide mb-2">{m.specialty}</p>
                             <p className="text-gray-500 text-sm mb-4 leading-relaxed">{m.bio}</p>
                             <button 
                                onClick={() => {
                                    setView(AppView.LIVE_COACH);
                                }}
                                className="bg-gray-100 text-gray-900 px-4 py-3 rounded-xl text-sm font-bold hover:bg-gray-200 w-full transition-colors flex items-center justify-center gap-2"
                             >
                                 <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"/> Talk with {m.name}
                             </button>
                         </div>
                     </div>
                 ))}
             </div>
        )}

      </div>

      {/* Bottom Nav */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 p-4 pb-8 flex justify-around items-center z-20 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
         <NavBtn icon={<HomeIcon />} label="Home" active={activeTab === 'home'} onClick={() => setActiveTab('home')} />
         <div 
            className="w-14 h-14 bg-gradient-to-tr from-teal-400 to-blue-500 rounded-full flex items-center justify-center -mt-8 shadow-lg ring-4 ring-white cursor-pointer hover:scale-105 transition-transform" 
            onClick={startWorkout}
         >
             <div className="w-0 h-0 border-t-[8px] border-t-transparent border-l-[14px] border-l-white border-b-[8px] border-b-transparent ml-1"></div>
         </div>
         <NavBtn icon={<Users />} label="Mentors" active={activeTab === 'mentors'} onClick={() => setActiveTab('mentors')} />
         <NavBtn icon={<UserIcon />} label="Profile" active={activeTab === 'profile'} onClick={() => setActiveTab('profile')} />
      </div>
    </div>
  );
}

const NavBtn = ({ icon, active, onClick }: any) => (
    <button 
        onClick={onClick} 
        className={`flex flex-col items-center gap-1 transition-colors ${active ? 'text-teal-600' : 'text-gray-400 hover:text-gray-600'}`}
    >
        {React.cloneElement(icon, { size: 24, strokeWidth: active ? 2.5 : 2 })}
    </button>
);
