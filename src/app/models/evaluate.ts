export interface Evaluate {
  id?: number;
  idBook?: number;
  idMember?: number;
  evaluateLevel?: number;
  createdAt?: string;
}

export interface EvaluateSummary {
  idBook: number;
  average: number;
  total: number;
}
