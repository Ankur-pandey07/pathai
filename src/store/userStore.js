import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useUserStore = create(
  persist(
    (set) => ({
      user: null,
      profile: null,
      skills: [],
      learningPath: null,
      progress: {},
      mood: "focused",

      setUser: (user) => set({ user }),
      setProfile: (profile) => set({ profile }),
      setSkills: (skills) => set({ skills }),
      setLearningPath: (path) => set({ learningPath: path }),
      setProgress: (progress) => set({ progress }),
      setMood: (mood) => set({ mood }),
      logout: () =>
        set({
          user: null,
          profile: null,
          skills: [],
          learningPath: null,
          progress: {},
        }),
    }),
    {
      name: "pathai-storage",
    }
  )
);