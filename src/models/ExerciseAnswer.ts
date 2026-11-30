import { Id } from "./common";
import { ExerciseType } from "./Exercises";
import { Answer } from "./ExerciseDetail";

interface SubmitAnswerBase {
  exerciseType: ExerciseType;
  completionTime: string; // ISO 8601 duration like "PT2M30S"
}

export interface SubmitSingleChoiceAnswer extends SubmitAnswerBase {
  exerciseType: "singleChoice";
  answer: string; // option key, e.g. "B"
}

export interface SubmitMultipleChoiceAnswer extends SubmitAnswerBase {
  exerciseType: "multipleChoice";
  answer: string[]; // option keys, e.g. ["A", "C"]
}

export interface SubmitTrueFalseAnswer extends SubmitAnswerBase {
  exerciseType: "trueFalse";
  answer: Record<string, boolean>;
}

export interface SubmitMatchingAnswer extends SubmitAnswerBase {
  exerciseType: "matching";
  answer: Record<string, number>;
}

export interface SubmitOpenEndedAnswer extends SubmitAnswerBase {
  exerciseType: "openEnded";
  answerFileIds: Id[];
}

export type SubmitExerciseAnswerPayload =
  | SubmitSingleChoiceAnswer
  | SubmitMultipleChoiceAnswer
  | SubmitTrueFalseAnswer
  | SubmitMatchingAnswer
  | SubmitOpenEndedAnswer;

export type SubmitExerciseAnswerResponse = Answer;
