"use client";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/core/common/avatar";
import { Badge } from "@/components/core/common/badge";
import { Button } from "@/components/core/common/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/core/common/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/core/common/dropdown-menu";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/core/common/tabs";
import { constants } from "@/settings";
import { Notification } from "@/store/queries/notification";
import {
  useGetInvitationsQuery,
  useGetUserTeamsQuery,
} from "@/store/queries/team";
import formatDateTime from "@/utils/dateTime";
import * as signalR from "@microsoft/signalr";
import Cookies from "js-cookie";
import {
  Bell,
  CalendarDays,
  ChevronRight,
  Clock,
  Filter,
  Users,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Toaster } from "sonner";
const TeamCard = dynamic(
  () =>
    import("@/components/core/common/team/invitation").then(
      (mod) => mod.TeamCard,
    ),
  { ssr: false },
);

interface Involvement {
  id: string;
  teamId: string;
  memberId: string;
  memberCode: string;
  memberName: string;
  isLeader: boolean;
  status: string;
}

interface Team {
  id: string;
  name: string;
  leaderId: string;
  contestRegistrationStatus: string;
  contestId: string;
  contestName: string;
  contestStatus: string;
  registrationDeadline: string;
  startTime: string;
  endTime: string;
  teamSize: number;
  involvements: Involvement[];
}

interface Invitation {
  id: string;
  teamId: string;
  memberId: string;
  memberCode: string;
  memberName: string;
  isLeader: boolean;
  status: string;
  createdDate: string;
}

export default function MyTeamsPage() {
  const [activeTab, setActiveTab] = useState("my-teams");
  const [filterStatus, setFilterStatus] = useState<
    "ComingSoon" | "InProgress" | "Closed"
  >("ComingSoon");

  const currentUserId = useSelector((state: any) => state.user.userId);
  const [connection, setConnection] = useState<signalR.HubConnection | null>();

  const {
    data: teamsData,
    isLoading: loadingTeams,
    refetch: refetchTeams,
  } = useGetUserTeamsQuery({});
  const {
    data: invitationsData,
    isLoading: loadingInvitations,
    refetch: refetchInvitations,
  } = useGetInvitationsQuery({});

  const teams = teamsData?.result || [];
  const invitations = invitationsData?.result || [];

  const getTimeLeft = (startTime: string) => {
    const now = new Date().getTime();
    const start = new Date(startTime).getTime();
    const distance = start - now;

    if (distance < 0) return "Contest has started!";

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor(
      (distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60),
    );

    return `${days}d ${hours}h`;
  };

  const filteredTeams = teams?.filter(
    (team: Team) => team.contestStatus === filterStatus,
  );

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

    newConnection.on(
      "ReceiveNotification",
      async (notification: Notification) => {
        if (notification.subject === "Invite To Team") {
          await refetchInvitations();
        }
      },
    );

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

  return (
    <div className="container mx-auto p-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold">My Teams & Invitations</h1>
        <div className="flex items-center">
          {invitations.length > 0 && (
            <div className="mr-4 flex items-center">
              <Badge className="mr-2 bg-red-500">{invitations.length}</Badge>
              <span className="text-sm">Pending Invitations</span>
            </div>
          )}
        </div>
      </div>

      <Tabs
        defaultValue="my-teams"
        onValueChange={setActiveTab}
        className="mb-6"
      >
        <div className="flex w-full max-w-2xl items-center justify-between">
          <TabsList className="flex max-w-md flex-grow rounded-lg bg-muted p-1">
            <TabsTrigger
              value="my-teams"
              className="flex flex-1 items-center justify-center gap-1 rounded-md px-3 py-1.5 text-sm font-medium transition data-[state=active]:bg-gray-200 data-[state=active]:text-gray-900 dark:data-[state=active]:bg-neutral-800 dark:data-[state=active]:text-white"
            >
              <Users className="h-4 w-4 text-muted-foreground" />
              <span>My Teams</span>
              <Badge variant="outline" className="ml-1 px-2 py-0.5 text-xs">
                {filteredTeams.length}
              </Badge>
            </TabsTrigger>

            <TabsTrigger
              value="invitations"
              className="flex flex-1 items-center justify-center gap-1 rounded-md px-3 py-1.5 text-sm font-medium transition data-[state=active]:bg-gray-200 data-[state=active]:text-gray-900 dark:data-[state=active]:bg-neutral-800 dark:data-[state=active]:text-white"
            >
              <Bell className="h-4 w-4 text-muted-foreground" />
              <span>Invitations</span>
              <Badge variant="outline" className="ml-1 px-2 py-0.5 text-xs">
                {invitations.length}
              </Badge>
            </TabsTrigger>
          </TabsList>

          {/* Bộ lọc chỉ hiển thị khi ở tab "My Teams" */}
          {activeTab === "my-teams" && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className="ml-3 flex w-48 items-center justify-start gap-2"
                >
                  <Filter className="h-5 w-5" />
                  <span>Filter: {filterStatus}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-32">
                {["ComingSoon", "InProgress", "Closed"].map((status) => (
                  <DropdownMenuItem
                    key={status}
                    onClick={() => setFilterStatus(status as any)}
                  >
                    {status}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        <TabsContent value="my-teams" className="mt-6">
          {filteredTeams.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2">
              {filteredTeams.map((team: Team) => (
                <Card key={team.id} className="overflow-hidden">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle>{team.name}</CardTitle>
                        <CardDescription className="mt-1">
                          {team.contestName}
                        </CardDescription>
                      </div>
                      <Badge
                        className={
                          team.contestStatus === "ComingSoon"
                            ? "bg-osu"
                            : team.contestStatus === "InProgress"
                              ? "bg-green-500"
                              : "bg-gray-500"
                        }
                      >
                        {team.contestStatus}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="pb-3">
                    <div className="mb-4 grid grid-cols-2 gap-4">
                      <div className="flex items-center">
                        <CalendarDays className="mr-2 h-4 w-4 text-muted-foreground" />
                        <div className="text-sm">
                          <p className="font-medium">Start Time</p>
                          <p className="text-muted-foreground">
                            {formatDateTime(team.startTime)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center">
                        <Clock className="mr-2 h-4 w-4 text-muted-foreground" />
                        <div className="text-sm">
                          <p className="font-medium">Time Left</p>
                          <p className="text-muted-foreground">
                            {getTimeLeft(team.startTime)}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mb-2">
                      <h4 className="mb-2 text-sm font-medium">
                        Team Members (
                        {
                          team.involvements.filter(
                            (member) => member.status === "Accepted",
                          ).length
                        }
                        /{team.teamSize})
                      </h4>

                      <div className="flex -space-x-2">
                        {team.involvements.map((member: Involvement) => (
                          <Avatar
                            key={member.id}
                            className="border-2 border-background"
                          >
                            <AvatarImage />
                            <AvatarFallback name={member.memberName}>
                              {member.memberName.substring(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="border-t bg-muted/50 pt-3">
                    <div className="flex w-full items-center justify-between">
                      <div className="text-sm text-muted-foreground">
                        Created {new Date().toDateString()}
                      </div>
                      <Link href={`/teams/${team.id}`}>
                        <Button variant="outline" size="sm" className="gap-1">
                          Manage Team
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </Link>
                    </div>
                  </CardFooter>
                </Card>
              ))}
            </div>
          ) : (
            filterStatus === "ComingSoon" && (
              <div className="rounded-lg border border-dashed p-8 text-center">
                <h3 className="mb-2 text-xl font-medium">
                  You haven't joined any teams yet
                </h3>
                <p className="mb-4 text-muted-foreground">
                  Browse contests and create or join a team to participate
                </p>
                <Link href="/contest">
                  <Button>Browse Contests</Button>
                </Link>
              </div>
            )
          )}
        </TabsContent>
        <TabsContent value="invitations" className="mt-6">
          {invitations.length === 0 ? (
            <div className="rounded-lg border border-dashed p-8 text-center">
              <h3 className="mb-2 text-xl font-medium">
                No pending invitations
              </h3>
              <p className="text-muted-foreground">
                When someone invites you to join their team, it will appear here
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {invitations.map((invitation: Invitation) => (
                <TeamCard
                  key={invitation.id}
                  invitation={invitation}
                  refetchInvitations={refetchInvitations}
                  refetchTeams={refetchTeams}
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <Toaster />
    </div>
  );
}
