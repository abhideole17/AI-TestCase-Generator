export interface TestCase {
  uuid: string; // Unique ID for React keys
  id: string; // User-facing ID (e.g., TC-001)
  title: string;
  preconditions: string;
  steps: string[];
  expectedResult: string;
  priority: 'High' | 'Medium' | 'Low';
  testType: 'Functional' | 'Negative' | 'Edge' | 'Security' | 'Performance' | 'Usability' | 'Other';
}

export interface GenerateResponse {
  testCases: TestCase[];
}
