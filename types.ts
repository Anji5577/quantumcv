
export interface DetectionResult {
  personId: number;
  boundingBox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  confidence: number;
  description: string;
  quantumStateAnalysis: string;
}

export enum AnalysisStatus {
  Idle = 'Idle',
  Analyzing = 'Analyzing',
  Success = 'Success',
  Error = 'Error',
}