import { api } from "../contests/contestDashboard";
interface CheatLogResponse {
  result: {
    contestId: string;
    students: Array<{
      studentId: string;
      studentName: string;
      cheatLogs: Array<{
        cheatLogId: string;
        violation: string;
        detail: string;
        createdDate: string;
        id: string;
      }>;
    }>;
  };
  success: boolean;
  message: string;
  errorCode: string | null;
  errorDetails: any | null;
}

const cheatLogApi = api.injectEndpoints({
  endpoints: (builder) => ({
    updateCheatLog: builder.mutation({
      query: (cheatLog) => ({
        url: "/api/cheatlogs",
        method: "PUT",
        body: cheatLog,
      }),
    }),
    getCheatLogs: builder.query<CheatLogResponse, string>({
      query: (contestId) => `/api/cheatlogs/cheat-list/${contestId}`,
      keepUnusedDataFor: 0, 
    }),
  }),
  overrideExisting: false,
});

export const { useUpdateCheatLogMutation, useGetCheatLogsQuery } = cheatLogApi;
