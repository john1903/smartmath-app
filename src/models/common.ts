// Shared primitives for the sst-smartmath-api schema.

// Opaque server-generated identifier — never assume a particular shape (UUID, ULID, etc.)
export type Id = string;

// Cursor-paginated list envelope used by every list endpoint.
export interface Page<T> {
  items: T[];
  nextCursor?: string;
}

export interface FileRef {
  id: Id;
  fileName?: string;
  uri: string;
  mimeType: string;
}
