"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowUpDown,
  Award,
  BarChart2,
  CheckCircle2,
  Clock,
  SnowflakeIcon as Confetti,
  Crown,
  Download,
  FileText,
  Flame,
  Info,
  Medal,
  RefreshCw,
  Search,
  Sparkles,
  Star,
  TrendingUp,
  Trophy,
  User,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";

// UI Components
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
  CardHeader,
  CardTitle,
} from "@/components/core/common/card";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/core/common/hover-card";
import { Input } from "@/components/core/common/input";
import { Progress } from "@/components/core/common/progress";
import { Skeleton } from "@/components/core/common/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/core/common/table";
import { Tabs, TabsContent } from "@/components/core/common/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/core/common/tooltip";
import { constants } from "@/settings";
import {
  useGetContestByIdQuery,
  useGetLeaderboardContestQuery,
} from "@/store/queries/contest";
import * as signalR from "@microsoft/signalr";
import Cookies from "js-cookie";
import { useSelector } from "react-redux";

// Team member interface
interface TeamMember {
  id: string;
  name: string;
  isLeader: boolean;
  avatar: string | null;
}

// Problem status interface
interface ProblemStatus {
  id: string;
  name: string;
  status: "solved" | "partial" | "failed" | "not_attempted";
  score: number;
  maxScore: number;
  passedTestCases?: number;
  totalTestCases?: number;
  lastSubmittedBy: TeamMember | null;
}

// Participant/Team interface for leaderboard
interface LeaderboardEntry {
  id: string;
  rank: number;
  teamSize: number;
  name: string;
  score: number;
  problemsSolved: number;
  totalProblems: number;
  totalTime: string;
  submissions: number;
  members: TeamMember[];
  problemStatuses: ProblemStatus[];
}

// Contest status type
type ContestStatus = "active" | "ended";

export default function LeaderboardTable({
  contestId,
  isTeamContest,
  contestStatus = "active",
}: {
  contestId: string;
  isTeamContest: boolean;
  contestStatus?: ContestStatus;
}) {
  const { data: contestData, isLoading: isContestLoading } =
    useGetContestByIdQuery(contestId) as {
      data: any;
      isLoading: boolean;
    };
  const {
    data: leaderboardData,
    isLoading,
    refetch,
  } = useGetLeaderboardContestQuery(contestId);

  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState("rank");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [highlightedEntry, setHighlightedEntry] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"table" | "cards">(
    contestStatus === "ended" ? "cards" : "table",
  );
  const [refreshing, setRefreshing] = useState(false);
  const [showConfetti, setShowConfetti] = useState(contestStatus === "ended");
  const currentUserId = useSelector((state: any) => state.user.userId);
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
      .withUrl(`${constants.API_SERVER}/contestHub`, {
        transport: signalR.HttpTransportType.WebSockets,
        accessTokenFactory: () => token || "",
        skipNegotiation: true,
      })
      .configureLogging(signalR.LogLevel.Debug)
      .withAutomaticReconnect()
      .build();

    newConnection.on("OnUpdateLeaderboard", async () => {
      await refetch();
    });

    newConnection
      .start()
      .then(() => {
        if (currentUserId) {
          newConnection
            .invoke("RegisterContestHub", contestId)
            .catch((err) => console.error("Error register contest hub:", err));
        }
      })
      .catch((err) => console.error("SignalR Connection Error:", err));

    setConnection(newConnection);

    return () => {
      if (
        newConnection &&
        newConnection.state === signalR.HubConnectionState.Connected
      ) {
        newConnection
          .invoke("CancelContestHub", contestId)
          .catch(console.error);
        newConnection.stop();
      }
    };
  }, [currentUserId]);

  // Update the user role determination
  const userRole = (() => {
    if (!contestData?.result) return "spectator";

    // If user is the contest author
    if (contestData.result.author?.id === "current-user-id")
      return "instructor";

    // In a real implementation, this would be determined by a backend API call
    // that checks if the user is registered for the contest
    return "participant";
  })();

  // For participant role - get user's ID or team ID
  const myTeamId = isTeamContest
    ? leaderboardData?.teams?.find((team) =>
        team.members.some((member) => member.id === currentUserId),
      )?.id
    : currentUserId;

  // Hide confetti after 5 seconds
  useEffect(() => {
    if (showConfetti) {
      const timer = setTimeout(() => {
        setShowConfetti(false);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [showConfetti]);

  // Simulate refresh
  const handleRefresh = () => {
    setRefreshing(true);
    refetch().then(() => {
      setTimeout(() => {
        setRefreshing(false);
      }, 800);
    });
  };

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  // Handle loading state
  if (isLoading || isContestLoading || refreshing) {
    return <LeaderboardSkeleton contestStatus={contestStatus} />;
  }

  // Handle no data
  if (!leaderboardData?.teams || leaderboardData.teams.length === 0) {
    return (
      <div className="w-full rounded-md border bg-background p-8 text-center shadow-sm">
        <AlertCircle className="mx-auto mb-2 h-8 w-8 text-muted-foreground" />
        <h3 className="mb-1 text-lg font-medium">
          {isTeamContest ? "No Teams Found" : "No Participants Found"}
        </h3>
        <p className="text-muted-foreground">
          There are no {isTeamContest ? "teams" : "participants"} in this
          contest yet.
        </p>
      </div>
    );
  }

  const entries = leaderboardData.teams;

  // Filter entries based on search query
  const filteredEntries = entries.filter((entry) => {
    const nameMatch = entry.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const memberMatch = entry.members.some((member) =>
      member.name.toLowerCase().includes(searchQuery.toLowerCase()),
    );
    return nameMatch || memberMatch;
  });

  // Sort entries based on selected field and direction
  const sortedEntries = [...filteredEntries].sort((a, b) => {
    if (sortField === "rank") {
      return sortDirection === "asc" ? a.rank - b.rank : b.rank - a.rank;
    }
    if (sortField === "name") {
      return sortDirection === "asc"
        ? a.name.localeCompare(b.name)
        : b.name.localeCompare(a.name);
    }
    if (sortField === "score") {
      return sortDirection === "asc" ? a.score - b.score : b.score - a.score;
    }
    if (sortField === "problemsSolved") {
      return sortDirection === "asc"
        ? a.problemsSolved - b.problemsSolved
        : b.problemsSolved - a.problemsSolved;
    }
    return 0;
  });

  // Calculate key statistics for the leaderboard
  const totalEntries = sortedEntries.length;
  const entriesWithSubmissions = sortedEntries.filter(
    (entry) => entry.problemsSolved > 0,
  ).length;
  const averageScore =
    totalEntries > 0
      ? sortedEntries.reduce((sum, entry) => sum + entry.score, 0) /
        totalEntries
      : 0;
  const topScore = sortedEntries.length > 0 ? sortedEntries[0].score : 0;

  // Calculate total possible score
  const totalPossibleScore =
    entries.length > 0 && entries[0].problemStatuses
      ? entries[0].problemStatuses.reduce(
          (sum, problemStatus) => sum + problemStatus.maxScore,
          0,
        )
      : 0;

  // Get top 3 winners for award ceremony
  const winners = sortedEntries.slice(0, 3);

  // Render My Team/Participant section for participants
  const renderMyEntrySection = () => {
    if (userRole !== "participant") return null;

    const myEntry = sortedEntries?.find((entry) => entry.id === myTeamId);
    if (!myEntry) return null;

    return (
      <Card className="mb-6 overflow-hidden border-primary/50 shadow-md">
        <div className="h-1.5 bg-gradient-to-r from-primary to-primary/70"></div>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2">
            {isTeamContest ? (
              <>
                <Users className="h-5 w-5 text-primary" />
                My Team
              </>
            ) : (
              <>
                <User className="h-5 w-5 text-primary" />
                My Progress
              </>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col justify-between gap-4 md:flex-row">
            <div>
              <h3 className="text-lg font-bold">{myEntry.name}</h3>

              {isTeamContest && myEntry.members.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {myEntry.members.map((member) => (
                    <Badge
                      key={member.id}
                      variant={member.isLeader ? "default" : "outline"}
                      className="flex items-center gap-1 px-2 py-1"
                    >
                      <Avatar className="mr-1 h-4 w-4">
                        <AvatarImage src={member.avatar || undefined} />
                        <AvatarFallback name={member.name.charAt(0)}>
                          {member.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      {member.name}
                      {member.isLeader && <Award className="ml-1 h-3 w-3" />}
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-col items-end">
              <div className="bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-3xl font-bold text-transparent">
                {myEntry.score}
              </div>
              <div className="text-sm text-muted-foreground">
                out of {totalPossibleScore} points
              </div>

              <div className="mt-2 flex items-center gap-4">
                <div className="flex items-center">
                  <CheckCircle2 className="mr-1 h-4 w-4 text-green-500" />
                  <span>
                    {myEntry.problemsSolved}/{myEntry.totalProblems} problems
                  </span>
                </div>
                <div className="flex items-center">
                  <Trophy className="mr-1 h-4 w-4 text-amber-500" />
                  <span>Rank #{myEntry.rank}</span>
                </div>
              </div>
            </div>
          </div>

          <div>
            <div className="mb-1 flex justify-between text-sm">
              <span>{isTeamContest ? "Team Progress" : "Progress"}</span>
              <span>
                {myEntry.score} / {totalPossibleScore} points
              </span>
            </div>
            <Progress
              value={(myEntry.score / totalPossibleScore) * 100}
              className="h-2.5 [&>div]:bg-gradient-to-r [&>div]:from-primary [&>div]:to-primary/80"
            />
          </div>

          {myEntry.problemStatuses && myEntry.problemStatuses.length > 0 && (
            <div className="border-t pt-4">
              <Tabs defaultValue="problems">
                <div className="mb-3 flex items-center justify-between">
                  <h4 className="text-sm font-medium">Problem Status</h4>
                </div>

                <TabsContent value="problems" className="mt-0">
                  <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                    {myEntry.problemStatuses.map((problem) => {
                      const getStatusColor = () => {
                        if (problem.status === "solved")
                          return "bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800";
                        if (problem.status === "partial")
                          return "bg-amber-50 border-amber-200 dark:bg-amber-900/20 dark:border-amber-800";
                        if (problem.status === "failed")
                          return "bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800";
                        return "bg-muted/50";
                      };

                      const getStatusIcon = () => {
                        if (problem.status === "solved")
                          return (
                            <CheckCircle2 className="h-4 w-4 text-green-500" />
                          );
                        if (problem.status === "partial")
                          return (
                            <AlertCircle className="h-4 w-4 text-amber-500" />
                          );
                        if (problem.status === "failed")
                          return (
                            <AlertCircle className="h-4 w-4 text-red-500" />
                          );
                        return (
                          <Clock className="h-4 w-4 text-muted-foreground" />
                        );
                      };

                      return (
                        <div
                          key={problem.id}
                          className={`rounded-md border p-3 ${getStatusColor()}`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">
                              {problem.name}
                            </span>
                            {getStatusIcon()}
                          </div>
                          <div className="mt-1.5 flex items-center justify-between text-xs text-muted-foreground">
                            <span>
                              {problem.score} / {problem.maxScore} pts
                            </span>
                            {problem.lastSubmittedBy && (
                              <span className="flex items-center">
                                <User className="mr-1 h-3 w-3" />
                                {problem.lastSubmittedBy.name}
                              </span>
                            )}
                          </div>
                          {problem.passedTestCases !== undefined &&
                            problem.totalTestCases !== undefined && (
                              <div className="mt-2">
                                <div className="mb-1 flex justify-between text-xs">
                                  <span>Tests</span>
                                  <span>
                                    {problem.passedTestCases}/
                                    {problem.totalTestCases}
                                  </span>
                                </div>
                                <Progress
                                  value={
                                    (problem.passedTestCases /
                                      (problem.totalTestCases || 1)) *
                                    100
                                  }
                                  className="h-1.5"
                                />
                              </div>
                            )}
                        </div>
                      );
                    })}
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  // Render Award Ceremony for ended contests
  const renderAwardCeremony = () => {
    if (contestStatus !== "ended" || winners.length === 0) return null;

    return (
      <div className="mb-10">
        <div className="relative overflow-hidden rounded-lg bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10 p-8 shadow-lg">
          {showConfetti && (
            <div className="absolute inset-0 z-0 overflow-hidden">
              {Array.from({ length: 30 }).map((_, i) => (
                <div
                  key={i}
                  className="absolute"
                  style={{
                    left: `${Math.random() * 100}%`,
                    top: `${Math.random() * 100}%`,
                    transform: `rotate(${Math.random() * 360}deg)`,
                    opacity: 0.7 + Math.random() * 0.3,
                    animation: `fall ${1 + Math.random() * 4}s linear ${Math.random() * 2}s infinite`,
                  }}
                >
                  {i % 3 === 0 ? (
                    <Confetti className="h-4 w-4 text-yellow-500" />
                  ) : i % 3 === 1 ? (
                    <Star className="h-3 w-3 text-primary" />
                  ) : (
                    <Confetti className="h-5 w-5 text-amber-500" />
                  )}
                </div>
              ))}
            </div>
          )}

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="relative z-10"
          >
            <h2 className="mb-8 text-center text-3xl font-bold">
              <Sparkles className="mr-2 inline-block h-7 w-7 text-yellow-500" />
              Contest Champions
              <Sparkles className="ml-2 inline-block h-7 w-7 text-yellow-500" />
            </h2>

            <div className="flex flex-col items-center justify-center gap-8 md:flex-row">
              {/* Second Place */}
              {winners.length > 1 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  className="md:order-0 order-1 flex flex-col items-center md:mt-16"
                >
                  <div className="relative mb-4">
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <Medal className="h-8 w-8 text-gray-400" />
                    </div>
                    <div className="rounded-full bg-gradient-to-r from-gray-300 to-gray-400 p-1">
                      <Avatar className="h-24 w-24 border-4 border-gray-200 shadow-lg">
                        <AvatarImage
                          src={winners[1].members[0]?.avatar || undefined}
                        />
                        <AvatarFallback
                          name={winners[1].name.charAt(0)}
                          className="bg-gray-200 text-xl"
                        >
                          {winners[1].name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="mb-1 text-lg font-bold">
                      {winners[1].name}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      2nd Place
                    </div>
                    <div className="mt-1 text-xl font-bold text-gray-500">
                      {winners[1].score} pts
                    </div>
                  </div>
                </motion.div>
              )}

              {/* First Place */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="order-0 flex flex-col items-center md:order-1"
              >
                <div className="relative mb-4">
                  <div className="absolute -top-5 left-1/2 -translate-x-1/2">
                    <Crown className="h-10 w-10 text-yellow-500" />
                  </div>
                  <div className="rounded-full bg-gradient-to-r from-yellow-400 to-amber-500 p-1.5">
                    <Avatar className="h-32 w-32 border-4 border-yellow-100 shadow-lg">
                      <AvatarImage
                        src={winners[0].members[0]?.avatar || undefined}
                      />
                      <AvatarFallback
                        name={winners[0].name.charAt(0)}
                        className="bg-yellow-100 text-2xl"
                      >
                        {winners[0].name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                  <motion.div
                    animate={{
                      scale: [1, 1.1, 1],
                      rotate: [0, 5, 0, -5, 0],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Number.POSITIVE_INFINITY,
                      repeatType: "loop",
                    }}
                    className="absolute -right-2 -top-2"
                  >
                    <Flame className="h-8 w-8 text-amber-500" />
                  </motion.div>
                </div>
                <div className="text-center">
                  <div className="mb-1 bg-gradient-to-r from-yellow-500 to-amber-500 bg-clip-text text-2xl font-bold text-transparent">
                    {winners[0].name}
                  </div>
                  <div className="text-sm text-muted-foreground">Champion</div>
                  <div className="mt-1 text-2xl font-bold text-yellow-500">
                    {winners[0].score} pts
                  </div>
                </div>
              </motion.div>

              {/* Third Place */}
              {winners.length > 2 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                  className="order-2 flex flex-col items-center md:mt-20"
                >
                  <div className="relative mb-4">
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <Medal className="h-7 w-7 text-amber-700" />
                    </div>
                    <div className="rounded-full bg-gradient-to-r from-amber-700 to-amber-800 p-1">
                      <Avatar className="h-20 w-20 border-4 border-amber-100 shadow-lg">
                        <AvatarImage
                          src={winners[2].members[0]?.avatar || undefined}
                        />
                        <AvatarFallback
                          name={winners[2].name.charAt(0)}
                          className="bg-amber-100 text-lg"
                        >
                          {winners[2].name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="mb-1 text-lg font-bold">
                      {winners[2].name}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      3rd Place
                    </div>
                    <div className="mt-1 text-xl font-bold text-amber-700">
                      {winners[2].score} pts
                    </div>
                  </div>
                </motion.div>
              )}
            </div>

            <div className="mt-10 text-center">
              <p className="text-muted-foreground">
                Congratulations to all participants for their outstanding
                performance!
              </p>
              <Button
                variant="outline"
                className="mt-4 bg-gradient-to-r from-primary/10 to-primary/5 transition-all duration-300 hover:from-primary/20 hover:to-primary/10"
                onClick={() => setShowConfetti(true)}
              >
                <Sparkles className="mr-2 h-4 w-4" />
                Celebrate Again
              </Button>
            </div>
          </motion.div>
        </div>
      </div>
    );
  };

  // Render entry card (for cards view)
  const renderEntryCard = (entry: LeaderboardEntry, index: number) => {
    // Get rank-specific styling
    const getRankStyles = () => {
      if (entry.rank === 1) {
        return {
          badgeClass:
            "bg-gradient-to-r from-yellow-400 to-amber-500 text-white",
          textClass: "text-yellow-500",
          iconColor: "text-yellow-500 fill-yellow-500",
          borderClass: "border-yellow-400",
          gradientClass: "from-yellow-500 to-amber-500",
        };
      } else if (entry.rank === 2) {
        return {
          badgeClass: "bg-gradient-to-r from-gray-400 to-gray-500 text-white",
          textClass: "text-gray-500",
          iconColor: "text-gray-400",
          borderClass: "border-gray-400",
          gradientClass: "from-gray-400 to-gray-500",
        };
      } else if (entry.rank === 3) {
        return {
          badgeClass: "bg-gradient-to-r from-amber-700 to-amber-800 text-white",
          textClass: "text-amber-700",
          iconColor: "text-amber-700",
          borderClass: "border-amber-700",
          gradientClass: "from-amber-700 to-amber-800",
        };
      } else {
        return {
          badgeClass: "bg-muted text-muted-foreground",
          textClass: "text-primary",
          iconColor: "text-primary",
          borderClass: "border-muted",
          gradientClass: "from-primary/80 to-primary",
        };
      }
    };

    const styles = getRankStyles();

    return (
      <motion.div
        key={entry.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.3, delay: index * 0.05 }}
      >
        <Card
          className={`overflow-hidden ${
            entry.id === myTeamId
              ? "border-2 border-primary shadow-md"
              : entry.rank <= 3
                ? `border-2 ${styles.borderClass} shadow-md`
                : "hover:border-primary/30"
          } transition-all duration-300 hover:shadow-lg`}
        >
          <CardContent className="p-0">
            <div className="flex flex-col md:flex-row">
              <div
                className={`flex items-center justify-center p-4 text-2xl font-bold md:w-20 ${styles.badgeClass}`}
              >
                {entry.rank === 1 && (
                  <Crown className="absolute -top-1 left-1/2 h-5 w-5 -translate-x-1/2 text-white" />
                )}
                {entry.rank}
              </div>

              <div className="flex-1 p-4">
                <div className="flex flex-col justify-between gap-4 md:flex-row">
                  <div>
                    <h3 className="flex items-center text-lg font-bold">
                      {entry.name}
                      {entry.id === myTeamId && (
                        <Badge
                          variant="outline"
                          className="ml-2 border-primary text-primary"
                        >
                          {isTeamContest ? "My Team" : "You"}
                        </Badge>
                      )}
                      {entry.rank <= 3 && (
                        <Trophy
                          className={`ml-2 h-5 w-5 ${styles.iconColor}`}
                        />
                      )}
                    </h3>

                    {isTeamContest && entry.members.length > 0 && (
                      <div className="mt-1 flex items-center text-sm text-muted-foreground">
                        <Users className="mr-1 h-4 w-4" />
                        {entry.members.length} members
                      </div>
                    )}

                    {isTeamContest && entry.members.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {entry.members.slice(0, 3).map((member) => (
                          <Badge
                            key={member.id}
                            variant="outline"
                            className="text-xs"
                          >
                            {member.name}
                            {member.isLeader && (
                              <Award className="ml-1 h-3 w-3" />
                            )}
                          </Badge>
                        ))}
                        {entry.members.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{entry.members.length - 3} more
                          </Badge>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex flex-col items-end justify-between md:mt-0">
                    <div
                      className={`bg-gradient-to-r bg-clip-text text-3xl font-bold text-transparent ${styles.gradientClass}`}
                    >
                      {entry.score.toFixed(1)}
                    </div>
                    <div className="text-sm text-muted-foreground">points</div>

                    <div className="mt-2 flex items-center gap-2">
                      <div className="flex items-center">
                        <CheckCircle2 className="mr-1 h-4 w-4 text-green-500" />
                        <span>
                          {entry.problemsSolved}/{entry.totalProblems}
                        </span>
                      </div>
                      <div className="flex items-center">
                        <Clock className="mr-1 h-4 w-4 text-muted-foreground" />
                        <span>{entry.totalTime}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="mb-1 flex justify-between text-xs">
                    <span>Problems Solved</span>
                    <span>
                      {entry.problemsSolved}/{entry.totalProblems}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-secondary">
                    <div
                      className={`h-full bg-gradient-to-r ${styles.gradientClass}`}
                      style={{
                        width: `${(entry.problemsSolved / entry.totalProblems) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  };

  // Render entry row (for table view)
  const renderEntryRow = (entry: LeaderboardEntry, index: number) => {
    // Get rank-specific styling
    const getRankStyles = () => {
      if (entry.rank === 1) {
        return {
          bgClass: "bg-yellow-50 dark:bg-yellow-950/20",
          textClass: "text-yellow-500",
          iconColor: "text-yellow-500 fill-yellow-500",
          borderClass: "border-yellow-400",
          badgeClass:
            "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
        };
      } else if (entry.rank === 2) {
        return {
          bgClass: "bg-gray-50 dark:bg-gray-900/20",
          textClass: "text-gray-500",
          iconColor: "text-gray-400",
          borderClass: "border-gray-400",
          badgeClass:
            "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300",
        };
      } else if (entry.rank === 3) {
        return {
          bgClass: "bg-amber-50 dark:bg-amber-950/20",
          textClass: "text-amber-700",
          iconColor: "text-amber-700",
          borderClass: "border-amber-700",
          badgeClass:
            "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
        };
      } else {
        return {
          bgClass: "",
          textClass: "text-primary",
          iconColor: "text-primary",
          borderClass: "border-muted",
          badgeClass: "bg-muted text-muted-foreground",
        };
      }
    };

    const styles = getRankStyles();

    return (
      <motion.tr
        key={entry.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.2, delay: index * 0.03 }}
        className={`${
          entry.id === myTeamId
            ? "bg-primary/10"
            : entry.rank <= 3
              ? styles.bgClass
              : ""
        } ${highlightedEntry === entry.id ? "bg-secondary/50" : ""} transition-colors hover:bg-muted/50`}
        onMouseEnter={() => setHighlightedEntry(entry.id)}
        onMouseLeave={() => setHighlightedEntry(null)}
      >
        <TableCell className="font-medium">
          <div className="flex items-center">
            <div
              className={`mr-2 flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                entry.rank === 1
                  ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300"
                  : entry.rank === 2
                    ? "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300"
                    : entry.rank === 3
                      ? "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300"
                      : "border border-transparent bg-transparent text-muted-foreground"
              }`}
            >
              {entry.rank === 1 ? (
                <Crown className="h-3.5 w-3.5 text-yellow-500" />
              ) : (
                <span>{entry.rank}</span>
              )}
            </div>
          </div>
        </TableCell>

        <TableCell>
          <HoverCard>
            <HoverCardTrigger asChild>
              <div className="cursor-pointer">
                <div className="flex items-center font-medium">
                  {entry.name}
                  {entry.id === myTeamId && (
                    <Badge
                      variant="outline"
                      className="ml-2 border-primary text-xs text-primary"
                    >
                      {isTeamContest ? "My Team" : "You"}
                    </Badge>
                  )}
                </div>
                {isTeamContest && (
                  <div className="flex items-center text-xs text-muted-foreground">
                    <Users className="mr-1 h-3.5 w-3.5" />
                    {entry.members.length} members
                  </div>
                )}
              </div>
            </HoverCardTrigger>
            <HoverCardContent className="w-80">
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="text-sm font-semibold">{entry.name}</h4>
                </div>
                <div className={`text-2xl font-bold ${styles.textClass}`}>
                  {entry.score}
                </div>
              </div>

              {isTeamContest && entry.members.length > 0 && (
                <div className="mt-2 border-t pt-2">
                  <div className="mb-1 text-xs text-muted-foreground">
                    Team Members
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {entry.members.map((member) => (
                      <Badge
                        key={member.id}
                        variant="outline"
                        className="flex items-center gap-1 text-xs"
                      >
                        {member.name}
                        {member.isLeader && (
                          <Award className="ml-0.5 h-3 w-3" />
                        )}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-3">
                <div className="mb-2 flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center">
                      <CheckCircle2 className="mr-1 h-4 w-4 text-green-500" />
                      <span>
                        {entry.problemsSolved}/{entry.totalProblems}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <Clock className="mr-1 h-4 w-4 text-muted-foreground" />
                      <span>{entry.totalTime}</span>
                    </div>
                  </div>
                </div>

                <div className="mb-3">
                  <div className="mb-1 flex justify-between text-xs">
                    <span>Problems Solved</span>
                    <span>
                      {entry.problemsSolved}/{entry.totalProblems}
                    </span>
                  </div>
                  <Progress
                    value={(entry.problemsSolved / entry.totalProblems) * 100}
                    className="h-2"
                  />
                </div>
              </div>

              <div className="border-t pt-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">
                    Submissions
                  </span>
                  <span className="text-xs font-medium">
                    {entry.submissions}
                  </span>
                </div>
              </div>
            </HoverCardContent>
          </HoverCard>
        </TableCell>
        <TableCell className={`text-right font-bold ${styles.textClass}`}>
          {entry.score.toFixed(1)}
        </TableCell>
        <TableCell className="text-right">
          <div className="flex items-center justify-end gap-1">
            <span>
              {entry.problemsSolved}/{entry.totalProblems}
            </span>
            <CheckCircle2 className="h-4 w-4 text-green-500" />
          </div>
        </TableCell>
        <TableCell className="text-right">
          <div className="flex items-center justify-end gap-1">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span>{entry.totalTime}</span>
          </div>
        </TableCell>
      </motion.tr>
    );
  };

  return (
    <div className="w-full space-y-6">
      {/* Award Ceremony for ended contests */}
      {contestStatus === "ended" && renderAwardCeremony()}

      {/* My Team/Participant section for participants */}
      {userRole === "participant" && renderMyEntrySection()}

      <div className="flex flex-col justify-between gap-4 sm:flex-row">
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={`Search ${isTeamContest ? "teams" : "participants"}...`}
            className="pl-8"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setViewMode(viewMode === "cards" ? "table" : "cards")
                  }
                >
                  {viewMode === "cards" ? (
                    <FileText className="mr-1 h-4 w-4" />
                  ) : (
                    <BarChart2 className="mr-1 h-4 w-4" />
                  )}
                  <span className="hidden sm:inline">
                    {viewMode === "cards" ? "Table View" : "Card View"}
                  </span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Switch view mode</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={refreshing}
            className="relative overflow-hidden"
          >
            <RefreshCw
              className={`mr-1 h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
            />
            <span className="hidden sm:inline">Refresh</span>
            {refreshing && (
              <div className="absolute bottom-0 left-0 h-0.5 animate-[progress_0.8s_ease-in-out] bg-primary"></div>
            )}
          </Button>

          {userRole === "instructor" && (
            <Button variant="outline" size="sm">
              <Download className="mr-1 h-4 w-4" />
              <span className="hidden sm:inline">Export</span>
            </Button>
          )}
        </div>
      </div>

      {/* Stats Overview */}
      {userRole !== "spectator" && (
        <Card className="overflow-hidden bg-muted/30 shadow-sm">
          <div className="h-1 bg-gradient-to-r from-primary/30 to-primary/10"></div>
          <CardContent className="p-4">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="flex items-center text-lg font-medium">
                <BarChart2 className="mr-2 h-5 w-5 text-primary/70" />
                Leaderboard Statistics
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              <div className="rounded-lg border border-muted bg-background p-3 shadow-sm">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Total {isTeamContest ? "Teams" : "Participants"}
                    </p>
                    <p className="text-2xl font-bold">{totalEntries}</p>
                  </div>
                  {isTeamContest ? (
                    <Users className="h-5 w-5 text-primary" />
                  ) : (
                    <User className="h-5 w-5 text-primary" />
                  )}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {entriesWithSubmissions} with submissions
                </p>
              </div>

              <div className="rounded-lg border border-muted bg-background p-3 shadow-sm">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Average Score
                    </p>
                    <p className="text-2xl font-bold">
                      {averageScore.toFixed(1)}
                    </p>
                  </div>
                  <TrendingUp className="h-5 w-5 text-green-500" />
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Top score: {topScore.toFixed(1)}
                </p>
              </div>

              <div className="rounded-lg border border-muted bg-background p-3 shadow-sm">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Avg. Problems Solved
                    </p>
                    <p className="text-2xl font-bold">
                      {(
                        sortedEntries.reduce(
                          (sum, entry) => sum + entry.problemsSolved,
                          0,
                        ) / totalEntries
                      ).toFixed(1)}
                    </p>
                  </div>
                  <CheckCircle2 className="h-5 w-5 text-primary" />
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Out of {sortedEntries[0]?.totalProblems || 0} problems
                </p>
              </div>

              <div className="rounded-lg border border-muted bg-background p-3 shadow-sm">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Top Performers
                    </p>
                    <p className="text-2xl font-bold">3</p>
                  </div>
                  <Medal className="h-5 w-5 text-yellow-500" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {viewMode === "cards" && (
        <div className="grid grid-cols-1 gap-4">
          <AnimatePresence>
            {sortedEntries.map((entry, index) => renderEntryCard(entry, index))}
          </AnimatePresence>

          {filteredEntries.length === 0 && (
            <div className="rounded-md border p-8 text-center">
              <AlertCircle className="mx-auto mb-2 h-8 w-8 text-muted-foreground" />
              <h3 className="mb-1 text-lg font-medium">
                {isTeamContest ? "No Teams Found" : "No Participants Found"}
              </h3>
              <p className="text-muted-foreground">
                No {isTeamContest ? "teams" : "participants"} found matching
                your search criteria.
              </p>
            </div>
          )}
        </div>
      )}

      {viewMode === "table" && (
        <div className="overflow-hidden rounded-md border shadow-sm">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="w-16">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="-ml-4 font-medium"
                    onClick={() => handleSort("rank")}
                  >
                    Rank
                    <ArrowUpDown className="ml-1 h-3 w-3" />
                  </Button>
                </TableHead>
                <TableHead>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="-ml-4 font-medium"
                    onClick={() => handleSort("name")}
                  >
                    {isTeamContest ? "Team" : "Participant"}
                    <ArrowUpDown className="ml-1 h-3 w-3" />
                  </Button>
                </TableHead>
                <TableHead className="w-24 text-right">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="-ml-4 font-medium"
                    onClick={() => handleSort("score")}
                  >
                    Score
                    <ArrowUpDown className="ml-1 h-3 w-3" />
                  </Button>
                </TableHead>
                <TableHead className="w-32 text-right">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="-ml-4 font-medium"
                    onClick={() => handleSort("problemsSolved")}
                  >
                    Problems
                    <ArrowUpDown className="ml-1 h-3 w-3" />
                  </Button>
                </TableHead>
                <TableHead className="w-32 text-right">Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <AnimatePresence>
                {sortedEntries.map((entry, index) =>
                  renderEntryRow(entry, index),
                )}
              </AnimatePresence>

              {filteredEntries.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={userRole === "spectator" ? 5 : 6}
                    className="h-24 text-center"
                  >
                    <AlertCircle className="mx-auto mb-2 h-8 w-8 text-muted-foreground" />
                    <h3 className="mb-1 text-lg font-medium">
                      {isTeamContest
                        ? "No Teams Found"
                        : "No Participants Found"}
                    </h3>
                    <p className="text-muted-foreground">
                      No {isTeamContest ? "teams" : "participants"} found
                      matching your search criteria.
                    </p>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}

      {userRole === "instructor" && (
        <div className="mt-6 rounded-md border bg-muted/30 p-4 shadow-sm">
          <div className="mb-2 flex items-center gap-2">
            <Info className="h-4 w-4 text-primary" />
            <h3 className="font-medium">Instructor Insights</h3>
          </div>
          <p className="text-sm text-muted-foreground">
            The average score is {averageScore.toFixed(1)} points.{" "}
            {Math.round((entriesWithSubmissions / totalEntries) * 100)}% of{" "}
            {isTeamContest ? "teams" : "participants"} have submitted at least
            one solution. The most challenging problem appears to be Problem #3
            with only 42% of {isTeamContest ? "teams" : "participants"} solving
            it correctly.
          </p>
        </div>
      )}

      <style jsx global>{`
        @keyframes fall {
          0% {
            transform: translateY(-10px) rotate(0deg);
            opacity: 0;
          }
          10% {
            opacity: 1;
          }
          100% {
            transform: translateY(100vh) rotate(360deg);
            opacity: 0;
          }
        }

        @keyframes progress {
          0% {
            width: 0%;
          }
          100% {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
}

function LeaderboardSkeleton({
  contestStatus = "active",
}: {
  contestStatus?: "active" | "ended";
}) {
  return (
    <div className="w-full space-y-6">
      {/* Award ceremony skeleton for ended contests */}
      {contestStatus === "ended" && (
        <div className="mb-8">
          <Skeleton className="h-72 w-full rounded-lg" />
        </div>
      )}

      <div className="flex items-center justify-between">
        <Skeleton className="h-10 w-64" />
        <div className="flex gap-2">
          <Skeleton className="h-9 w-24" />
          <Skeleton className="h-9 w-24" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-28 w-full" />
      </div>

      <div className="space-y-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
    </div>
  );
}
