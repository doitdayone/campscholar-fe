import { endpointTeam } from "@/helpers/enpoints";
import { QueryListResponse } from "@/types/query-model";
import { baseApi } from "../base";

export type UserPreviewInfoResponse = {
  id: string;
  name: string;
  email: string;
  code: string;
};

export const teamAPI = baseApi.injectEndpoints({
  endpoints: (build) => ({
    createOrUpdateTeam: build.mutation({
      query: (teamData) => ({
        url: endpointTeam.CREATE_OR_UPDATE_TEAM,
        method: "PUT",
        body: teamData,
      }),
    }),
    getTeamById: build.query({
      query: (teamId) => endpointTeam.GET_TEAM_BY_ID.replace("{id}", teamId),
    }),
    leaveTeam: build.mutation({
      query: (teamData) => ({
        url: endpointTeam.LEAVE_TEAM,
        method: "DELETE",
        body: teamData,
      }),
    }),
    deleteTeam: build.mutation({
      query: (teamId) => ({
        url: endpointTeam.DELETE_TEAM.replace("{id}", teamId),
        method: "DELETE",
      }),
    }),
    removeTeamMember: build.mutation({
      query: (teamData) => ({
        url: endpointTeam.REMOVE_TEAM_MEMBER,
        method: "DELETE",
        body: teamData,
      }),
    }),
    inviteMember: build.mutation({
      query: (teamData) => ({
        url: endpointTeam.INVITE_MEMBER,
        method: "PUT",
        body: teamData,
      }),
    }),
    updateTeamName: build.mutation({
      query: (teamData) => ({
        url: endpointTeam.CREATE_OR_UPDATE_TEAM,
        method: "PUT",
        body: teamData,
      }),
    }),
    getUserTeams: build.query({
      query: () => ({
        url: endpointTeam.GET_USER_TEAMS,
        method: "GET",
      }),
    }),
    getInvitations: build.query({
      query: () => ({
        url: endpointTeam.GET_INVITATIONS,
        method: "GET",
      }),
    }),
    acceptInvitation: build.mutation({
      query: (data) => ({
        url: endpointTeam.ACCEPT_INVITATION,
        method: "PUT",
        body: data,
      }),
    }),
    declineInvitation: build.mutation({
      query: (data) => ({
        url: endpointTeam.DECLINE_INVITATION,
        method: "PUT",
        body: data,
      }),
    }),
    getTeamForContest: build.query({
      query: (contestId) =>
        endpointTeam.GET_TEAM_FOR_CONTEST.replace("{contestId}", contestId),
    }),
    getAvailableUsersToInvite: build.query<
      QueryListResponse<UserPreviewInfoResponse>,
      {
        teamId: string;
        searchKeyword?: string | null;
      }
    >({
      query: ({ teamId, searchKeyword }) => {
        const queryParams = new URLSearchParams();
        queryParams.append("teamId", teamId);
        if (searchKeyword) {
          queryParams.append("searchKeyword", searchKeyword);
        }
        return `${endpointTeam.GET_AVAILABLE_USERS}?${queryParams.toString()}`;
      },
    }),
    registerContest: build.mutation({
      query: (body) => ({
        url: endpointTeam.REGISTER_CONTEST,
        method: "PUT",
        body,
      }),
    }),
  }),
});

export const {
  useCreateOrUpdateTeamMutation,
  useGetTeamByIdQuery,
  useLeaveTeamMutation,
  useRemoveTeamMemberMutation,
  useInviteMemberMutation,
  useUpdateTeamNameMutation,
  useGetUserTeamsQuery,
  useGetInvitationsQuery,
  useAcceptInvitationMutation,
  useDeclineInvitationMutation,
  useDeleteTeamMutation,
  useGetTeamForContestQuery,
  useGetAvailableUsersToInviteQuery,
  useRegisterContestMutation,
} = teamAPI;
