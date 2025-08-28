export interface BestSubmission {
    submittedBy: string;
    submittedAt: string;
    testCasesPassed: number;
    totalTestCases: number;
    score: number;
  }
  
  export interface Problem {
    problemId: string;
    problemName: string;
    difficulty: "hard" | "medium" | "easy";
    points: number;
    resolvedStatus: string;
    type: "SQL" | "programming";
    bestSubmission?: BestSubmission;
  }
  
  export const dummyProblems: Problem[] = [
    {
      problemId: "f7b7711d-4c77-4fd6-a817-83f5e2131a72",
      problemName: "Student-Course Relationship Analysis",
      difficulty: "easy",
      points: 100,
      resolvedStatus: "solved",
      type: "SQL",
      bestSubmission: {
        submittedBy: "Alice",
        submittedAt: "2025-03-16T06:20:00Z",
        testCasesPassed: 10,
        totalTestCases: 10,
        score: 100,
      },
    },
    {
      problemId: "c0fb94b8-7eef-470e-bc46-3b9fbfcd449c",
      problemName: "Best Time to Buy and Sell Stock",
      difficulty: "easy",
      points: 100,
      resolvedStatus: "attempted",
      type: "programming",
      bestSubmission: {
        submittedBy: "Bob",
        submittedAt: "2025-03-15T02:00:00Z",
        testCasesPassed: 6,
        totalTestCases: 10,
        score: 60,
      },
    },
    {
      problemId: "818847d3-5558-483a-918f-d04828ddea03",
      problemName: "Two Sum",
      difficulty: "easy",
      points: 100,
      resolvedStatus: "notAttempted",
      type: "programming",
    },
    {
      problemId: "a554f525-5ffa-406f-a2c7-1f2cb2145bfb",
      problemName: "Find Students Older Than 18",
      difficulty: "easy",
      points: 100,
      resolvedStatus: "solved",
      type: "SQL",
      bestSubmission: {
        submittedBy: "Charlie",
        submittedAt: "2025-03-16T05:00:00Z",
        testCasesPassed: 9,
        totalTestCases: 10,
        score: 90,
      },
    },
    {
      problemId: "55cbbc8b-3cbf-40cd-bfe1-92a345c62e73",
      problemName: "Count Employees Per Department",
      difficulty: "easy",
      points: 100,
      resolvedStatus: "solved",
      type: "SQL",
      bestSubmission: {
        submittedBy: "Dana",
        submittedAt: "2025-03-15T06:30:00Z",
        testCasesPassed: 10,
        totalTestCases: 10,
        score: 100,
      },
    }
  ];
  