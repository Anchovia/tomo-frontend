export type FocusDistraction =
  'SMARTPHONE_SNS' | 'NOISE' | 'FATIGUE' | 'DISTRACTING_THOUGHTS' | 'OTHERS_INTERRUPTION' | 'OTHER';

export type CreateFocusReflectionRequest = {
  focusScore: number;
  distractions?: FocusDistraction[];
  otherDistraction?: string;
  note?: string;
};

export type CreateFocusReflectionResponse = {
  recordId: number;
};

export type UpdateFocusReflectionRequest = {
  focusScore?: number;
  distractions?: FocusDistraction[] | null;
  otherDistraction?: string | null;
  note?: string | null;
};

export type FocusReflection = {
  sessionId: string;
  focusScore: number;
  distractions: FocusDistraction[];
  otherDistraction: string | null;
  note: string | null;
};
