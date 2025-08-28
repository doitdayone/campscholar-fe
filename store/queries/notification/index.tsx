import { endpointNotification } from "@/helpers/enpoints";
import {
  QueryListResponse,
  QueryListResultResponse,
  QueryRequest,
} from "@/types/query-model";
import { baseApi } from "../base";

export type Notification = {
  id: string;
  senderId: string;
  receiverId: string;
  message?: string;
  subject: string;
  createdDate: string;
  isRead: boolean;
  contestId?: string;
  teamId?: string;
};

export type NotificationHistory = {
  id: string;
  senderId: string;
  message?: string;
  subject: string;
  createdDate: string;
  contestId?: string;
  teamId?: string;
};

type NotificationQueryRequest = QueryRequest & {
  receiverId: string;
};

type ReadNotificationRequest = {
  notificationId: string;
  receiverId: string;
};

type SendContestNotificationRequest = {
  contestId: string;
  subject: string;
  message: string;
};

export const notificationAPI = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getNotifications: build.query<
      QueryListResultResponse<Notification>,
      NotificationQueryRequest
    >({
      query: (params) => {
        const queryParams = new URLSearchParams();
        queryParams.append("pageSize", params.pageSize.toString());
        queryParams.append("pageIndex", params.pageIndex.toString());
        queryParams.append("receiverId", params.receiverId.toString());
        return {
          url: `${endpointNotification.GET_NOTIFICATIONS}?${queryParams.toString()}`,
        };
      },
    }),
    readNotification: build.mutation<void, ReadNotificationRequest>({
      query: ({ notificationId, receiverId }) => ({
        url: `${endpointNotification.READ_NOTIFICATION.replace("{notificationId}", notificationId)}`,
        method: "PUT",
        params: { receiverId },
      }),
    }),
    sendContestNotification: build.mutation<
      void,
      SendContestNotificationRequest
    >({
      query: (data) => ({
        url: `${endpointNotification.SEND_CONTEST_NOTIFICATION}`.replace(
          "{contestId}",
          data.contestId,
        ),
        method: "POST",
        body: {
          subject: data.subject,
          message: data.message,
        },
      }),
    }),
    getContestNotificationHistories: build.query<
      QueryListResponse<NotificationHistory>,
      { contestId: string }
    >({
      query: ({ contestId }) => {
        return {
          url: `${endpointNotification.GET_NOTIFICATION_HISTORIES}`.replace(
            "{contestId}",
            contestId,
          ),
        };
      },
    }),
  }),
});

export const {
  useGetNotificationsQuery,
  useReadNotificationMutation,
  useSendContestNotificationMutation,
  useGetContestNotificationHistoriesQuery,
} = notificationAPI;
