"use client";

import {
  ObjectResponse,
  QueryListResultResponse,
  QueryRequest,
} from "@/types/query-model";
import { baseApi } from "../base";

import { endpointTopic } from "@/helpers/enpoints";
import { Problem } from "../problem";

export interface Topic {
  id: string;
  name: string;
  numberOfProblems: number;
  isExamMode: boolean;
  authorId: string;
  problems: Problem[];
  createdDate: string;
  updatedDate: string;
}

export interface UpdateTopicRequest {
  id?: string;
  name: string;
  isExamMode: boolean;
}

export interface TopicByInstructorQueryRequest extends QueryRequest {
  instructorId: string;
}

export interface TopicAssignable {
  id: string;
  name: string;
  authorName: string;
  numberOfProblems: number;
}

export const topicAPI = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getTopicById: build.query<ObjectResponse<Topic>, string>({
      query: (id) => endpointTopic.GET_TOPIC_BY_ID.replace("{id}", id),
    }),

    getAllTopicsByInstructor: build.query<
      QueryListResultResponse<Topic>,
      TopicByInstructorQueryRequest
    >({
      query: (params) => {
        const queryParams = new URLSearchParams();
        queryParams.append("pageSize", params.pageSize.toString());
        queryParams.append("pageIndex", (params.pageIndex + 1).toString());
        if (params.sorting.length > 0) {
          queryParams.append("sortField", params.sorting[0].id);
          queryParams.append("asc", params.sorting[0].desc ? "false" : "true");
        }

        params.filters.forEach((filter: any) => {
          queryParams.append(`filter.${filter.id}`, filter?.value);
        });
        return `${endpointTopic.GET_ALL_TOPICS_BY_INSTRUCTOR.replace("{instructorId}", params.instructorId)}?${queryParams.toString()}`;
      },
    }),

    getAllTopics: build.query({
      query: ({
        pageSize = 10,
        pageIndex = 0,
        filter = "",
        sortField = "",
        asc = true,
      }) => {
        const queryParams = new URLSearchParams({
          PageSize: pageSize.toString(),
          PageIndex: pageIndex.toString(),
          Filter: filter,
          SortField: sortField,
          Asc: asc.toString(),
        }).toString();
        return `${endpointTopic.GET_ALL_TOPICS}?${queryParams}`;
      },
    }),

    deleteTopicById: build.mutation({
      query: (id: string) => ({
        url: endpointTopic.DELETE_TOPIC.replace("{id}", id),
        method: "DELETE",
      }),
    }),

    updateTopic: build.mutation<
      { result: { id: string }; success: boolean },
      UpdateTopicRequest
    >({
      query: (topicData) => ({
        url: endpointTopic.CREATE_OR_UPDATE_TOPIC,
        method: "PUT",
        body: topicData,
      }),
    }),
    importProblems: build.mutation<
      { success: boolean },
      { topicId: string; problems: { id: string; point: number }[] }
    >({
      query: ({ topicId, problems }) => ({
        url: endpointTopic.IMPORT_PROBLEMS.replace("{topicId}", topicId),
        method: "POST",
        body: { problems },
      }),
    }),
    getTopicAssignable: build.query<
      { result: { items: TopicAssignable[]; total: number } },
      {
        classId: string;
        skip?: number;
        pageIndex?: number;
        pageSize?: number;
        filterName?: string;
      }
    >({
      query: ({ classId, skip, pageIndex, pageSize, filterName }) => {
        const params = new URLSearchParams();

        if (skip !== undefined) params.append("skip", skip.toString());
        if (pageIndex !== undefined)
          params.append("pageIndex", pageIndex.toString());
        if (pageSize !== undefined)
          params.append("pageSize", pageSize.toString());
        if (filterName) params.append("Filter.Name", filterName);
        return {
          url: `${endpointTopic.GET_ALL_TOPIC_ASSIGNABLE.replace("classId", classId)}?${params.toString()}`,
          method: "GET",
        };
      },
    }),
    removeProblemFromTopic: build.mutation<
      { success: boolean },
      { topicId: string; problemId: string }
    >({
      query: ({ topicId, problemId }) => {
        const url = endpointTopic.REMOVE_PROBLEM_FROM_TOPIC.replace(
          "{topicId}",
          topicId,
        );
        return {
          url: `${url}?problemId=${problemId}`,
          method: "DELETE",
        };
      },
    }),
  }),
});

export const {
  useGetTopicByIdQuery,
  useGetAllTopicsByInstructorQuery,
  useGetAllTopicsQuery,
  useDeleteTopicByIdMutation,
  useUpdateTopicMutation,
  useImportProblemsMutation,
  useGetTopicAssignableQuery,
  useRemoveProblemFromTopicMutation,
} = topicAPI;
