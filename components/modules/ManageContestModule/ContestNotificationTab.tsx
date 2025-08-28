"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/core/common/card";
import { CenteredMessage } from "@/components/core/common/centered-message";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/core/common/tabs";
import { useGetContestNotificationHistoriesQuery } from "@/store/queries/notification";
import { useEffect, useState } from "react";
import { ContestNotificationForm } from "./ContestNotificationForm";

interface ContestNotificationTabProps {
  contestId: string;
  contestName: string;
}

export function ContestNotificationTab({
  contestId,
  contestName,
}: ContestNotificationTabProps) {
  const [activeTab, setActiveTab] = useState("send");
  const [isNotificationSent, setIsNotificationSent] = useState(false);

  const {
    data: notificationHistory,
    isLoading,
    refetch,
  } = useGetContestNotificationHistoriesQuery(
    { contestId },
    { skip: activeTab !== "history" },
  );

  const handleNotificationSuccess = () => {
    setIsNotificationSent(true);
    if (activeTab === "history") {
      refetch();
    }
  };

  useEffect(() => {
    setIsNotificationSent(false);
  }, [activeTab]);

  return (
    <Tabs defaultValue="send" onValueChange={setActiveTab} className="w-full">
      <TabsList className="mb-4 w-full">
        <TabsTrigger value="send" className="flex-1">
          Send Notification
        </TabsTrigger>
        <TabsTrigger value="history" className="flex-1">
          Notification History
        </TabsTrigger>
      </TabsList>

      <TabsContent value="send">
        {isNotificationSent ? (
          <CenteredMessage
            title="Notification Sent"
            message="Your notification has been sent successfully to participants."
            type="success"
            action={
              <button
                onClick={() => setIsNotificationSent(false)}
                className="mt-4 rounded-md bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90"
              >
                Send Another Notification
              </button>
            }
          />
        ) : (
          <ContestNotificationForm
            contestId={contestId}
            contestName={contestName}
            onSuccess={handleNotificationSuccess}
          />
        )}
      </TabsContent>

      <TabsContent value="history">
        {isLoading ? (
          <div className="flex justify-center p-8">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
          </div>
        ) : notificationHistory?.result?.length ? (
          <div className="space-y-4">
            {notificationHistory.result.map((notification) => (
              <Card key={notification.id}>
                <CardHeader>
                  <CardTitle className="text-base">
                    {notification.subject}
                  </CardTitle>
                  <div className="text-xs text-muted-foreground">
                    Sent: {new Date(notification.createdDate).toLocaleString()}
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="whitespace-pre-wrap text-sm">
                    {notification.message}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <CenteredMessage
            title="No Notifications Yet"
            message="You haven't sent any notifications for this contest yet."
            type="info"
          />
        )}
      </TabsContent>
    </Tabs>
  );
}
