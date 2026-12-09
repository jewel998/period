import type { LocalDate } from "@period/core/types/local-date";
import type { MoodLog } from "@period/core/types/mood";
import type { MoodCategory } from "@period/core/types/profile";

/**
 * The log saved when she picks a mood face on Today. The face is one of the five categories, so the log
 * is the plainest one that `categorizeMood` reads back as that category: a score for most, a top score
 * with high energy for energetic, and the irritable tag for irritable (a tag wins over the score).
 */
export function moodLogForCategory(date: LocalDate, category: MoodCategory): MoodLog {
  switch (category) {
    case "happy":
      return { date, score: 4 };
    case "calm":
      return { date, score: 3 };
    case "energetic":
      return { date, score: 5, energy: 5 };
    case "low":
      return { date, score: 2 };
    case "irritable":
      return { date, score: 3, emotions: ["irritable"] };
  }
}
