"use client";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/core/common/popover";
import { constants } from "@/settings";
import {
  Notification,
  useGetNotificationsQuery,
  useReadNotificationMutation,
} from "@/store/queries/notification";
import { cn } from "@/utils/cn";
import * as signalR from "@microsoft/signalr";
import Cookies from "js-cookie";
import { Bell } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";

export function NotificationPopup() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isRefetching, setIsRefetching] = useState(false);
  const bellRef = useRef<HTMLButtonElement>(null); // Ref for the bell icon
  const currentUserId = useSelector((state: any) => state.user.userId);
  const { data, isLoading, refetch } = useGetNotificationsQuery({
    pageIndex: page,
    pageSize: 5,
    filters: [],
    sorting: [],
    globalFilter: "",
    receiverId: currentUserId,
  });
  const [readNotification] = useReadNotificationMutation();
  const router = useRouter();
  const [connection, setConnection] = useState<signalR.HubConnection | null>();

  useEffect(() => {
    const token = Cookies.get("_access_token");

    if (
      connection &&
      connection.state === signalR.HubConnectionState.Connected
    ) {
      return;
    }

    const newConnection = new signalR.HubConnectionBuilder()
      .withUrl(`${constants.API_SERVER}/notificationHub`, {
        transport: signalR.HttpTransportType.WebSockets,
        accessTokenFactory: () => token || "",
        skipNegotiation: true,
      })
      .configureLogging(signalR.LogLevel.Debug)
      .withAutomaticReconnect()
      .build();

    newConnection.on("ReceiveNotification", async (data: Notification) => {
      setIsRefetching(true);
      await refetch();
      setTimeout(() => {
        setIsRefetching(false);
      }, 1000);
    });

    newConnection
      .start()
      .then(() => {
        if (currentUserId) {
          newConnection
            .invoke("IdentifyUser", currentUserId)
            .catch((err) => console.error("Error identifying user:", err));
        }
      })
      .catch((err) => console.error("SignalR Connection Error:", err));

    setConnection(newConnection);

    return () => {
      if (
        newConnection &&
        newConnection.state === signalR.HubConnectionState.Connected
      ) {
        newConnection.stop();
      }
    };
  }, [currentUserId]);

  useEffect(() => {
    if (data) {
      (data.result?.items || []).forEach((notification) => {
        setNotifications((prev) => {
          let mergedNotifications = [];
          if (prev.some((n) => n.id === notification.id))
            mergedNotifications = prev;
          else {
            mergedNotifications = [...prev, notification].sort(
              (a, b) =>
                new Date(b.createdDate).getTime() -
                new Date(a.createdDate).getTime(),
            );
          }
          setHasMore(mergedNotifications.length < (data?.result?.total || 0));

          return mergedNotifications;
        });
      });
    }
  }, [data]);

  useEffect(() => {
    if (notifications) {
      setUnreadCount(notifications.filter((n) => !n.isRead).length);
    }
  }, [notifications]);

  const handleMarkAsRead = async (id: string) => {
    if (!currentUserId) return;

    try {
      await readNotification({
        notificationId: id,
        receiverId: currentUserId,
      }).unwrap();

      const notification = notifications.find((n) => n.id === id);
      if (!notification) return;

      if (notification.subject === "Invite To Team") {
        router.push("/teams");
      } else if (notification.contestId) {
        router.push(`/contest/${notification.contestId}`);
      } else if (notification.teamId) {
        router.push(`/teams/${notification.teamId}`);
      }

      await refetch();
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
    }
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          ref={bellRef}
          className={cn(
            "relative inline-flex items-center justify-center rounded-full p-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            isRefetching && "animate-shake",
          )}
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="end" sideOffset={5}>
        <div className="max-h-[300px] overflow-y-auto">
          {notifications.length > 0 ? (
            <div>
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={cn(
                    "flex cursor-pointer gap-3 border-b px-4 py-3 transition-colors hover:bg-muted/50",
                    !notification.isRead && "bg-muted/20",
                  )}
                  onClick={() => handleMarkAsRead(notification.id)}
                >
                  <div className="mt-1 flex-shrink-0">
                    <div
                      className={cn(
                        "h-2 w-2 rounded-full",
                        notification.isRead ? "bg-muted" : "bg-primary",
                      )}
                    />
                  </div>
                  <div className="max-w-[100%] flex-1">
                    <div className="flex items-start justify-between">
                      <p className="text-ellipsis text-sm font-medium">
                        {notification.subject}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {new Date(notification.createdDate).toLocaleDateString(
                          [],
                          {
                            hour: "2-digit",
                            minute: "2-digit",
                          },
                        )}
                      </p>
                    </div>
                    <p className="overflow-hidden text-ellipsis text-sm text-muted-foreground">
                      {notification.message}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8">
              <p className="text-sm text-muted-foreground">No notifications</p>
            </div>
          )}

          {isLoading && notifications.length > 0 && (
            <div className="flex items-center justify-center py-4">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
            </div>
          )}
        </div>
        <div className="border-t p-2">
          <button
            onClick={() => setPage(page + 1)}
            disabled={isLoading || !hasMore}
            className={cn(
              "w-full rounded-md p-2 text-center text-xs font-medium transition-colors",
              hasMore
                ? "bg-primary/10 text-primary hover:bg-primary/20"
                : "cursor-not-allowed bg-muted text-muted-foreground",
            )}
          >
            {isLoading
              ? "Loading..."
              : !hasMore
                ? "No more notifications"
                : "View more notifications"}
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

// Add CSS for the shake animation
