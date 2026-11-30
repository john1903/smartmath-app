import { FileRef, Id } from "./common";
import { DifficultyLevel, ExerciseType, FeedbackStatus } from "./Exercises";

// Student-facing exercise view (no solutions) — polymorphic by exerciseType.
interface ExerciseViewBase {
  id: Id;
  exerciseType: ExerciseType;
  difficultyLevel: DifficultyLevel;
  maxPoints: number;
  title: string;
  description: string; // may contain LaTeX between $...$ or $$...$$
  illustrations?: FileRef[];
}

export interface ExerciseViewSingleChoice extends ExerciseViewBase {
  exerciseType: "singleChoice";
  options: Record<string, string>;
}

export interface ExerciseViewMultipleChoice extends ExerciseViewBase {
  exerciseType: "multipleChoice";
  options: Record<string, string>;
}

export interface ExerciseViewTrueFalse extends ExerciseViewBase {
  exerciseType: "trueFalse";
  statements: Record<string, string>;
}

export interface ExerciseViewMatching extends ExerciseViewBase {
  exerciseType: "matching";
  optionsRowFirst: Record<string, string>;
  optionsRowSecond: Record<string, string>;
}

export interface ExerciseViewOpenEnded extends ExerciseViewBase {
  exerciseType: "openEnded";
}

export type ExerciseView =
  | ExerciseViewSingleChoice
  | ExerciseViewMultipleChoice
  | ExerciseViewTrueFalse
  | ExerciseViewMatching
  | ExerciseViewOpenEnded;

// Answer with feedback — polymorphic by exerciseType. Returned by GET /me/exercises/{id}
// and by PUT /me/exercises/{id}/answer.
interface AnswerBase {
  id: Id;
  exerciseId: Id;
  exerciseType: ExerciseType;
  feedbackStatus: FeedbackStatus;
  points: number;
  submittedAt: string;
  completionTime: string; // ISO 8601 duration, e.g. "PT1M30S"
}

export interface AnswerSingleChoice extends AnswerBase {
  exerciseType: "singleChoice";
  answer: string;
  solution: string;
}

export interface AnswerMultipleChoice extends AnswerBase {
  exerciseType: "multipleChoice";
  answer: string[];
  solution: string[];
}

export interface AnswerTrueFalse extends AnswerBase {
  exerciseType: "trueFalse";
  answer: Record<string, boolean>;
  solution: Record<string, boolean>;
}

export interface AnswerMatching extends AnswerBase {
  exerciseType: "matching";
  answer: Record<string, number>;
  solution: Record<string, number>;
}

export interface AnswerOpenEnded extends AnswerBase {
  exerciseType: "openEnded";
  answerFileIds: Id[];
  feedback?: string; // AI-generated, may contain LaTeX
  solution?: string;
}

export type Answer =
  | AnswerSingleChoice
  | AnswerMultipleChoice
  | AnswerTrueFalse
  | AnswerMatching
  | AnswerOpenEnded;

export interface ExerciseResponse {
  exercise: ExerciseView;
  answer?: Answer;
}
