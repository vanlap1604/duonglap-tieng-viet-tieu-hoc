export type ReadingGenre =
  | 'Học vần'
  | 'Truyện kể'
  | 'Thơ / Vần điệu'
  | 'Văn bản thông tin'
  | 'Truyện cổ tích / Truyền thuyết'
  | 'Kí / Miêu tả';

export interface LessonReadingEntry {
  genre: ReadingGenre;
  passage: string;
  spellingBreakdown?: string[];
  vocab: Array<[word: string, meaning: string]>;
  comprehension: {
    question: string;
    choices: [string, string, string, string]; // choices[0] is always the correct answer
    explanation: string;
  };
  discussion: string[];
  dictation: string;
}
