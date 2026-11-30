import { Id, Page } from "./common";

export interface Category {
  id: Id;
  name: string;
}

export type GetCategoriesResponse = Page<Category>;
