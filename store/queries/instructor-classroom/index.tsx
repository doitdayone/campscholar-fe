import { endpointClassroom, endpointSubmissions } from "@/helpers/enpoints";
import { ProgrammingLanguage } from "@/types/programming-languate";
import { ObjectResponse } from "@/types/query-model";
import { baseApi } from "../base";

export type TestCaseResultResponse = {
  testCaseId: string;
  input: string;
  expectedOutput: string;
  userOutput: string;
  isPassed: boolean;
};

export type StudentSubmissionDetailResponse = {
  studentId: string;
  studentCode: string;
  studentName: string;
  problemName: string;
  problemScore: number;
  submissionId: string;
  submissionCode: string;
  language: ProgrammingLanguage;
  submissionCount: number;
  totalExecutionTime: number;
  totalMemoryUsageInMB: number;
  testCaseResults: TestCaseResultResponse[];
  isPassed: boolean;
};

export type ProblemOfTopic = {
  problemId: string;
  problemName: string;
  maxScore: number;
  scoreEarned: number;
  status: string;
  submissions: number;
  lastSubmitted: string | null;
  topicId: string;
};

export type TopicOfStudentSubmission = {
  topicId: string;
  isExamMode: boolean;
  topicName: string;
  problems: ProblemOfTopic[];
};

export type StudentSubmissionPreviewResponse = {
  studentId: string;
  studentCode: string;
  studentName: string;
  overallProgress: number;
  topics: TopicOfStudentSubmission[];
};

export const instructorAPI = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getListClassByInstructor: build.query({
      query: (instructorId) =>
        `${endpointClassroom.GET_CLASSES_BY_INSTRUCTOR}?instructorId=${instructorId}`,
    }),
    getClassroomWithTopicsById: build.query({
      query: (classroomId) =>
        endpointClassroom.GET_CLASSROOM_WITH_TOPICS_BY_ID.replace(
          "{id}",
          classroomId,
        ),
    }),
    getClassroomWithStudentsPerformanceById: build.query({
      query: (classroomId) =>
        endpointClassroom.GET_CLASSROOM_WITH_STUDENTS_PERFORMANCE_BY_ID.replace(
          "{id}",
          classroomId,
        ),
    }),
    getStudentProgress: build.query({
      query: (classroomId) =>
        endpointClassroom.GET_CLASSROOM_STUDENTS_PROGRESS_FOR_INSTRUCTOR.replace(
          "{id}",
          classroomId,
        ),
    }),
    getStudentSubmissions: build.query<
      StudentSubmissionPreviewResponse,
      { classroomId: string; studentId: string }
    >({
      query: ({ classroomId, studentId }) =>
        endpointClassroom.GET_CLASSROOM_STUDENT_SUBMISSIONS_FOR_INSTRUCTOR.replace(
          "{classroomId}",
          classroomId,
        ).replace("{studentId}", studentId),
    }),
    getSubmissionDetails: build.query<
      ObjectResponse<StudentSubmissionDetailResponse>,
      { studentId: string; problemId: string }
    >({
      query: ({ studentId, problemId }) => {
        const queryParams = new URLSearchParams({
          userId: studentId,
          problemId,
        });
        return `${endpointSubmissions.GET_SUBMISSION_DETAILS}?${queryParams.toString()}`;
      },
    }),
    getSubmissionScoreFeedback: build.query({
      query: (submissionId) =>
        endpointSubmissions.GET_SUBMISSION_SCORE_FEEDBACK.replace(
          "{submissionId}",
          submissionId,
        ),
    }),
    updateSubmissionScore: build.mutation({
      query: ({ submissionId, score }) => ({
        url: endpointSubmissions.UPDATE_SUBMISSION_SCORE.replace(
          "{submissionId}",
          submissionId,
        ),
        method: "POST",
        body: { score },
      }),
    }),
    updateSubmissionFeedback: build.mutation({
      query: ({ submissionId, feedback }) => ({
        url: endpointSubmissions.UPDATE_SUBMISSION_FEEDBACK.replace(
          "{submissionId}",
          submissionId,
        ),
        method: "POST",
        body: { feedback },
      }),
    }),
    exportClassroomScores: build.query({
      query: (classroomId) => ({
        url: endpointClassroom.EXPORT_CLASSROOM_SCORES.replace(
          "{id}",
          classroomId,
        ),
        method: "GET",
        responseHandler: async (response) => {
          const blob = await response.blob();
          return { blob, headers: response.headers };
        },
        cache: "no-cache",
      }),
    }),
  }),
});

export const {
  useGetListClassByInstructorQuery,
  useGetClassroomWithTopicsByIdQuery,
  useGetClassroomWithStudentsPerformanceByIdQuery,
  useGetStudentProgressQuery,
  useGetStudentSubmissionsQuery,
  useGetSubmissionDetailsQuery,
  useGetSubmissionScoreFeedbackQuery,
  useUpdateSubmissionScoreMutation,
  useUpdateSubmissionFeedbackMutation,
  useExportClassroomScoresQuery,
} = instructorAPI;
