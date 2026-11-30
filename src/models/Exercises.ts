import { Id, Page } from "./common";

export type ExerciseType =
  | "singleChoice"
  | "multipleChoice"
  | "trueFalse"
  | "matching"
  | "openEnded";

export type DifficultyLevel = "easy" | "medium" | "hard";

export type FeedbackStatus =
  | "correct"
  | "pending"
  | "incorrect"
  | "failed"
  | "completed";

export interface ExerciseListItem {
  id: Id;
  title: string;
  difficultyLevel: DifficultyLevel;
  exerciseType: ExerciseType;
  maxPoints: number;
}

export interface AnswerListItem {
  id: Id;
  feedbackStatus: FeedbackStatus;
  points: number;
  submittedAt: string;
}

export interface ExerciseItem {
  exercise: ExerciseListItem;
  answer?: AnswerListItem;
}

export type GetExercisesResponse = Page<ExerciseItem>;
