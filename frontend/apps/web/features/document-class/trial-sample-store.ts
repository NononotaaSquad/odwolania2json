// Keeps the example PDF from /document-classes/new as the Class Trial sample of the created Draft.
interface TrialSample {
  documentClassId: string;
  file: File;
}

let currentSample: TrialSample | null = null;

export function setTrialSample(documentClassId: string, file: File): void {
  currentSample = { documentClassId, file };
}

export function getTrialSample(documentClassId: string): File | null {
  return currentSample?.documentClassId === documentClassId
    ? currentSample.file
    : null;
}

export function clearTrialSample(): void {
  currentSample = null;
}
