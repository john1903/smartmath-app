import { ExerciseListItem } from "./Exercises";

export type RecommendedExerciseModel = ExerciseListItem;

export const mapRecommendedExerciseResponse = (
  data: any
): RecommendedExerciseModel[] => {
  const items = Array.isArray(data) ? data : data?.items;
  if (!Array.isArray(items)) return [];

  return items.map((item) => ({
    id: item?.id ?? "",
    title: item?.title ?? "",
    difficultyLevel: item?.difficultyLevel ?? "easy",
    maxPoints: item?.maxPoints ?? 0,
    exerciseType: item?.exerciseType ?? "openEnded",
  }));
};
