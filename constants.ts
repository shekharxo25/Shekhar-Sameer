import { Mentor } from './types';

export const MENTORS: Mentor[] = [
  {
    id: 'm1',
    name: 'Coach Leo',
    bio: 'High energy, focuses on HIIT and functional strength. Keeps it fun!',
    specialty: 'HIIT & Cardio',
    avatarColor: 'bg-orange-400',
    voiceName: 'Puck'
  },
  {
    id: 'm2',
    name: 'Zen Maya',
    bio: 'Calm, collected, and focused on form and mindfulness.',
    specialty: 'Yoga & Pilates',
    avatarColor: 'bg-teal-400',
    voiceName: 'Kore'
  },
  {
    id: 'm3',
    name: 'Iron Marcus',
    bio: 'Old school strength training. Simple, effective, no excuses.',
    specialty: 'Strength & Hypertrophy',
    avatarColor: 'bg-blue-500',
    voiceName: 'Fenrir'
  }
];

export const GRADIENTS = {
  primary: 'bg-gradient-to-br from-teal-100 to-blue-200',
  secondary: 'bg-gradient-to-br from-violet-100 to-fuchsia-200',
  accent: 'bg-gradient-to-r from-emerald-400 to-cyan-400',
  button: 'bg-gray-900 text-white hover:bg-gray-800 transition-colors',
};
