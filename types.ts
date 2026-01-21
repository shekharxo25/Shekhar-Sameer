export enum FitnessGoal {
  WEIGHT_LOSS = 'Weight Loss',
  MUSCLE_GAIN = 'Muscle Gain',
  ENDURANCE = 'Endurance',
  GENERAL_FITNESS = 'General Fitness',
  RECOMPOSITION = 'Body Recomposition',
}

export enum ExperienceLevel {
  BEGINNER = 'Beginner',
  INTERMEDIATE = 'Intermediate',
  ADVANCED = 'Advanced',
}

export enum TrainingMethod {
  HOME = 'Home Workouts',
  GYM = 'Gym Workouts',
  HYBRID = 'Hybrid Training',
  YOGA = 'Yoga / Pilates',
  HIIT = 'HIIT / Cardio',
}

export interface UserProfile {
  name: string;
  goal: FitnessGoal;
  level: ExperienceLevel;
  method: TrainingMethod;
  schedule: string;
  mentorId: string;
}

export interface Mentor {
  id: string;
  name: string;
  bio: string;
  specialty: string;
  avatarColor: string;
  voiceName: string; // For TTS/Live
}

export interface Exercise {
  name: string;
  reps: string;
  sets: number;
  duration?: number; // seconds
  rest: number; // seconds
  instructions: string;
}

export interface WorkoutPlan {
  day: string;
  title: string;
  exercises: Exercise[];
}

export enum AppView {
  SPLASH,
  AUTH,
  ONBOARDING,
  DASHBOARD,
  WORKOUT_PLAYER,
  COMPLETION,
  MENTORS,
  PROFILE,
  LIVE_COACH,
}
