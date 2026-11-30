import { ExerciseListItem } from "./Exercises";

export type RecommendedExerciseModel = ExerciseListItem;

export const mapRecommendedExerciseResponse = (
  data: any
): RecommendedExerciseModel[] => {
  if (!Array.isArray(data)) return [];

  return data.map((item) => ({
    id: item?.id ?? "",
    title: item?.title ?? "",
    difficultyLevel: item?.difficultyLevel ?? "easy",
    maxPoints: item?.maxPoints ?? 0,
    exerciseType: item?.exerciseType ?? "openEnded",
  }));
};
