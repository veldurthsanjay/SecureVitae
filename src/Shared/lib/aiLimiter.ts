interface GenerationTrack {
  timestamps: number[];
}

export interface LimitStatus {
  allowed: boolean;
  timeLeftSeconds: number;
  message: string;
}

export const checkAiGenerationLimit = (featureKey: string): LimitStatus => {
  const LIMIT_WINDOW_MS = 1 * 60 * 1000; // 1 minute cooldown window
  const MAX_GENERATIONS = 3;             // Max 3 generations per 1 minute

  try {
    const rawData = localStorage.getItem(`sv_ai_limit_${featureKey}`);
    const track: GenerationTrack = rawData ? JSON.parse(rawData) : { timestamps: [] };

    const now = Date.now();
    // Filter out timestamps older than the window
    const recentTimestamps = track.timestamps.filter(ts => now - ts < LIMIT_WINDOW_MS);

    if (recentTimestamps.length >= MAX_GENERATIONS) {
      // Find the oldest timestamp in the active window to calculate exact remaining time
      const oldestActiveTs = recentTimestamps[0];
      const elapsed = now - oldestActiveTs;
      const remainingMs = LIMIT_WINDOW_MS - elapsed;
      const remainingSeconds = Math.max(1, Math.ceil(remainingMs / 1000));

      return {
        allowed: false,
        timeLeftSeconds: remainingSeconds,
        message: "You're moving fast!  To keep the ecosystem fast and fair for everyone, we've set a brief cooldown. Take a quick break and try again shortly."
      };
    }

    // Add current timestamp and save
    recentTimestamps.push(now);
    localStorage.setItem(`sv_ai_limit_${featureKey}`, JSON.stringify({ timestamps: recentTimestamps }));
    return { allowed: true, timeLeftSeconds: 0, message: "" };
  } catch (err) {
    console.error("AI Limiter error:", err);
    return { allowed: true, timeLeftSeconds: 0, message: "" }; // Fallback to allowed on error
  }
};
