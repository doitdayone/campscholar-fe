"use client";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/core/common/alert-dialog";
import { Avatar, AvatarFallback } from "@/components/core/common/avatar";
import { Badge } from "@/components/core/common/badge";
import { Button } from "@/components/core/common/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/core/common/card";
import { constants } from "@/settings";
import {
  useDeleteTeamMutation,
  useGetAvailableUsersToInviteQuery,
  useGetTeamByIdQuery,
  useInviteMemberMutation,
  useLeaveTeamMutation,
  useRemoveTeamMemberMutation,
  UserPreviewInfoResponse,
  useUpdateTeamNameMutation,
} from "@/store/queries/team";
import * as signalR from "@microsoft/signalr";
import Cookies from "js-cookie";
import {
  AlertCircle,
  Check,
  CircleX,
  LoaderCircle,
  LogOut,
  Mail,
  Trash2,
  UserMinus,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { CenteredMessage } from "../centered-message";
import { Input } from "../input";
interface TeamMember {
  memberId: string;
  memberName: string;
  memberCode: string;
  isLeader: boolean;
  status: "Accepted" | "Pending";
}

interface TeamManagementDashboardProps {
  teamId: string;
  userID: string;
}

function useDebouncedValue<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

export default function TeamManagementDashboard({
  teamId,
  userID,
}: TeamManagementDashboardProps) {
  const router = useRouter();
  const { data, isLoading, error, refetch } = useGetTeamByIdQuery(teamId);
  const [leaveTeam] = useLeaveTeamMutation();
  const [removeTeamMember] = useRemoveTeamMemberMutation();
  const [inviteMember] = useInviteMemberMutation();
  const [updateTeamName] = useUpdateTeamNameMutation();
  const [deleteTeam] = useDeleteTeamMutation();
  const [isEditingTeamName, setIsEditingTeamName] = useState(false);
  const [editedTeamName, setEditedTeamName] = useState<string>("");
  const [teamName, setTeamName] = useState<string>("");
  const [teamStatus, setTeamStatus] = useState<string>("");
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [isTeamMember, setIsTeamMember] = useState<boolean>(true);
  const [contestName, setContestName] = useState<string>("");
  const [isLeader, setIsLeader] = useState<boolean>(false);
  const [teamSize, setTeamSize] = useState<number>(1);
  const [newMemberCode, setNewMemberCode] = useState<string>("");
  const [searchedUserInput, setSearchedUserInput] = useState<string>("");
  const debouncedSearchTerm = useDebouncedValue(searchedUserInput, 1000);
  const [searchedUserResults, setSearchedUserResults] = useState<
    UserPreviewInfoResponse[]
  >([]);
  const [showResults, setShowResults] = useState(false);
  const { data: availableUsersData, isFetching: isFetchingAvailableUsers } =
    useGetAvailableUsersToInviteQuery(
      {
        teamId,
        searchKeyword: debouncedSearchTerm,
      },
      {
        skip: debouncedSearchTerm.length < 2,
      },
    );

  useEffect(() => {
    if (availableUsersData?.result) {
      setSearchedUserResults(availableUsersData.result);
    }
  }, [availableUsersData]);

  const [connection, setConnection] = useState<signalR.HubConnection | null>(
    null,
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
      .withUrl(`${constants.API_SERVER}/teamHub`, {
        transport: signalR.HttpTransportType.WebSockets,
        accessTokenFactory: () => token || "",
        skipNegotiation: true,
      })
      .withAutomaticReconnect()
      .build();

    async function startConnection() {
      try {
        await newConnection.start();
        setConnection(newConnection);

        setTimeout(async () => {
          if (newConnection.state === signalR.HubConnectionState.Connected) {
            await newConnection.invoke("JoinTeam", teamId);
          }
        }, 500);
      } catch (error) {
        console.error("Connection failed:", error);
      }
    }

    startConnection();

    newConnection.on("OnUpdateTeamInvolvement", async () => {
      await refetch();
    });

    return () => {
      if (newConnection.state === signalR.HubConnectionState.Connected) {
        newConnection.invoke("LeaveTeam", teamId).catch(console.error);
        newConnection.stop().catch(console.error);
      }
    };
  }, [teamId]);

  useEffect(() => {
    if (data?.result) {
      setTeamName(data.result.name);
      setContestName(data.result.contestName);
      setTeamSize(data.result.teamSize);
      const members: TeamMember[] =
        data.result.involvements?.map((m: any) => ({
          memberId: m.memberId,
          memberName: m.memberName,
          memberCode: m.memberCode,
          isLeader: m.isLeader,
          status: m.status,
        })) || [];
      setTeamStatus(data.result.contestStatus);
      setTeamMembers(members);
      setIsTeamMember(members.some((m) => m.memberId === userID));
      setIsLeader(data.result.leaderId === userID);
    } else if (!data?.result || data.result.length === 0) {
      setIsTeamMember(false);
    }
  }, [data, userID]);

  const activeMembers = teamMembers.filter(
    (member) => member.status === "Accepted",
  );
  const pendingMembers = teamMembers.filter(
    (member) => member.status === "Pending",
  );
  const canInviteMore = activeMembers.length + pendingMembers.length < teamSize;

  const handleUpdateTeamName = async () => {
    if (!editedTeamName.trim()) return;
    try {
      await updateTeamName({
        teamId,
        name: editedTeamName,
        contestId: data.result.contestId,
      }).unwrap();
      setTeamName(editedTeamName);
      setIsEditingTeamName(false);
      toast.success("Team name updated successfully.");
    } catch {
      toast.error("Failed to update team name.");
    }
  };

  const handleDeleteTeam = async (teamId: string) => {
    try {
      await deleteTeam(teamId).unwrap();
      toast.success("You have successfully delete the team.");
      router.push("/teams");
    } catch (error) {
      toast.error("Failed to delete team.");
    }
  };

  const handleLeaveTeam = async (memberId: string) => {
    try {
      await leaveTeam({ teamId, memberId }).unwrap();
      toast.success("You have successfully left the team.");
      router.push("/teams");
    } catch (error) {
      toast.error("Failed to leave team.");
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    try {
      await removeTeamMember({ teamId, memberId }).unwrap();
      toast.success("Member removed successfully.");
      setTeamMembers((prev) => prev.filter((m) => m.memberId !== memberId));
    } catch (error) {
      toast.error("Failed to remove member.");
    }
  };

  const handleInviteMember = async () => {
    if (!newMemberCode) {
      toast.error("Please enter a Student Code.");
      return;
    }

    if (teamMembers.length >= teamSize) {
      toast.error("Team is already full. Cannot invite more members.");
      return;
    }

    try {
      await inviteMember({ teamId, memberCode: newMemberCode }).unwrap();
      toast.success(`Invitation sent to ${newMemberCode}`);
      setNewMemberCode("");
      setSearchedUserInput("");
      await refetch();
    } catch (error) {
      toast.error("Failed to send invitation.");
    }
  };

  if (isLoading) return <p>Loading team details...</p>;
  if (error) return <p>Error fetching team details.</p>;

  return isTeamMember ? (
    <div className="space-y-6 p-6">
      <Card className="border border-gray-200 shadow-lg">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              {isEditingTeamName ? (
                <div className="flex items-center gap-2">
                  <Input
                    value={editedTeamName}
                    onChange={(e) => setEditedTeamName(e.target.value)}
                    className="max-w-xs"
                    autoFocus
                  />
                  <Button size="sm" onClick={handleUpdateTeamName}>
                    <Check className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setIsEditingTeamName(false);
                      setEditedTeamName(teamName);
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <CardTitle className="text-3xl font-bold">
                    {teamName}
                  </CardTitle>
                  {isLeader && (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-8 w-8 p-0"
                      disabled={teamStatus !== "ComingSoon"}
                      onClick={() => setIsEditingTeamName(true)}
                    >
                      <span className="sr-only">Edit team name</span>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-4 w-4"
                      >
                        <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                        <path d="m15 5 4 4" />
                      </svg>
                    </Button>
                  )}
                </div>
              )}
            </div>
            {!isLeader && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    disabled={teamStatus !== "ComingSoon"}
                    variant="destructive"
                    size="sm"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Leave Team
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will remove you from the team. You'll need a new
                      invitation to rejoin.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => handleLeaveTeam(userID)}>
                      Leave Team
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
            {isLeader && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    disabled={teamStatus !== "ComingSoon"}
                    variant="destructive"
                    size="sm"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete Team
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete team?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone. This will permanently delete
                      your team and remove all members from the team.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => handleDeleteTeam(teamId)}>
                      Delete Team
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
          {data?.result && (
            <CardDescription>
              Team for{" "}
              <a
                href={`/contest/${data.result.contestId}`}
                className="inline-flex items-center gap-1 text-primary underline-offset-4 transition-all duration-200 hover:underline"
              >
                {data.result.contestName}
              </a>{" "}
              ({activeMembers.length}/{teamSize} members)
            </CardDescription>
          )}
        </CardHeader>

        <CardContent>
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Team Members</h3>
            <div className="space-y-2">
              {teamMembers
                .filter((member) => member.status === "Accepted")
                .map((member) => (
                  <div
                    key={member.memberId}
                    className="flex items-center justify-between rounded-md border p-2"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarFallback name={member.memberName}>
                          {member.memberName.substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div>
                          {member.memberName}
                          {member.isLeader && (
                            <Badge
                              variant="outline"
                              className="ml-2 bg-destructive text-xs font-medium text-white"
                            >
                              Leader
                            </Badge>
                          )}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {member.memberCode}
                        </div>
                      </div>
                    </div>
                    {isLeader && !member.isLeader && (
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            disabled={teamStatus !== "ComingSoon"}
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0"
                          >
                            <span className="sr-only">Remove member</span>
                            <UserMinus className="h-4 w-4 text-destructive" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>
                              Remove team member?
                            </AlertDialogTitle>
                            <AlertDialogDescription>
                              This will remove {member.memberName} from your
                              team. They will need a new invitation to rejoin.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() =>
                                handleRemoveMember(member.memberId)
                              }
                            >
                              Remove
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    )}
                  </div>
                ))}
            </div>

            {pendingMembers.length > 0 && (
              <>
                <h3 className="text-sm font-medium">Pending Invitations</h3>
                <div className="space-y-2">
                  {pendingMembers.map((member) => (
                    <div
                      key={member.memberId}
                      className="flex items-center justify-between rounded-md border border-dashed p-2"
                    >
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarFallback name={member.memberName}>
                            {member.memberName.substring(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium">{member.memberName}</div>
                          <div className="text-xs text-muted-foreground">
                            {member.memberCode}
                          </div>
                        </div>
                      </div>
                      {isLeader && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveMember(member.memberId)}
                          className="h-8 w-8 p-0"
                        >
                          <span className="sr-only">Cancel invitation</span>
                          <X className="h-4 w-4 text-destructive" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </>
            )}

            {isLeader && canInviteMore && (
              <div className="mt-4 space-y-2">
                <h3 className="text-sm font-medium">Invite New Members</h3>
                <div className="flex gap-2">
                  <div className="relative w-[50%]">
                    <Input
                      placeholder="Search student..."
                      value={searchedUserInput}
                      onChange={(e) => {
                        setSearchedUserInput(e.target.value);
                        if (e.target.value.length >= 2) {
                          setShowResults(true);
                        } else {
                          setShowResults(false);
                        }
                      }}
                      onFocus={() => {
                        if (searchedUserInput.length >= 2) setShowResults(true);
                      }}
                      className="flex-1"
                    />
                    {searchedUserInput.length > 0 && (
                      <CircleX
                        className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer text-orange-600 transition-colors duration-200 hover:text-black"
                        onClick={() => {
                          setSearchedUserInput("");
                          setNewMemberCode("");
                          setShowResults(false);
                        }}
                      />
                    )}

                    {showResults && (
                      <div className="absolute z-50 mt-1 w-full overflow-auto rounded-md border bg-background shadow-lg">
                        {isFetchingAvailableUsers ? (
                          <div className="flex items-center justify-center p-4">
                            <LoaderCircle className="h-4 w-4 animate-spin" />
                            <span className="ml-2 text-sm">Searching...</span>
                          </div>
                        ) : searchedUserResults.length > 0 ? (
                          searchedUserResults.map((student) => (
                            <div
                              key={student.id}
                              className="flex cursor-pointer items-center justify-between px-4 py-2 hover:bg-accent"
                              onClick={() => {
                                setNewMemberCode(student.code);
                                setSearchedUserInput(
                                  `${student.name} - ${student.email}`,
                                );
                                setShowResults(false);
                              }}
                            >
                              <div>
                                <div className="font-medium">
                                  {student.name}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  {student.email}
                                </div>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="p-3 text-sm text-muted-foreground">
                            No students found
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      className="flex-1"
                      disabled={teamStatus !== "ComingSoon"}
                      onClick={handleInviteMember}
                    >
                      <Mail className="mr-2 h-4 w-4" />
                      Invite
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {!canInviteMore && (
              <div className="rounded-md bg-yellow-50 p-3 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-200">
                <div className="flex items-center">
                  <AlertCircle className="mr-2 h-4 w-4" />
                  <p className="text-sm">
                    {activeMembers.length === teamSize
                      ? "Team is full. No more members can be added."
                      : "Maximum pending invitations reached."}
                  </p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  ) : (
    <CenteredMessage
      title="Team Access Restricted"
      message="You are no longer a member of this team."
      type="warning"
      action={
        <Button onClick={() => router.push("/teams")} variant="outline">
          Browse Available Teams
        </Button>
      }
    />
  );
}
