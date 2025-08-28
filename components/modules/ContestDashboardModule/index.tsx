"use client";

import Back from "@/components/core/common/back";
import { Badge } from "@/components/core/common/badge";
import { Button } from "@/components/core/common/button";
import { Card } from "@/components/core/common/card";
import { Skeleton } from "@/components/core/common/skeleton";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/core/common/tabs";
import {
  useGetContestByIdQuery,
  useGetContestRoleQuery,
} from "@/store/queries/contest";
import { useGetTeamForContestQuery } from "@/store/queries/team";
import { isAfter, isBefore, parseISO } from "date-fns";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Award,
  BarChart3,
  Clock,
  Eye,
  Trophy,
  User,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import CheatMonitor from "./cheat-monitor";
import ContestAnalytics from "./contest-analytics";
import ContestStats from "./contest-stats";
import ContestTimer from "./contest-timer";
import ExamMode from "./exam-mode";
import LeaderboardTable from "./leaderboard-table";
// Define the Contest interface based on the API response
interface Contest {
  name: string;
  startTime: string;
  endTime: string;
  status: string;
  contestAuthorId: string;
  teamSize: number;
  totalProblems: number;
  registrationDeadline: string;
  participantType: string;
  landingPageFileName: string | null;
  author: {
    name: string;
    id: string;
  };
  problems: Array<{
    name: string;
    difficultyLevel: string;
    problemFileName: string;
    point: number;
    topicId: string | null;
    contestId: string;
    topicName: string | null;
    contestName: string;
    codeTemplate: string;
    isPublic: boolean;
    createdBy: string;
    categories: any | null;
    updatedDate: string;
    type: string;
    resolvedStatus: string;
    databaseState: string | null;
    sqlCommand: string | null;
    dataRecord: string | null;
    sqlSolution: string | null;
    id: string;
  }>;
  id: string;
}

// Define the API response interface
interface ContestResponse {
  result: Contest;
  success: boolean;
  message: string;
  errorCode: string | null;
  errorDetails: any | null;
}

export type UserRole = "spectator" | "participant" | "instructor";

export default function ContestDashboard({ contestId }: { contestId: string }) {
  const { data, error, isLoading, refetch } = useGetContestByIdQuery(
    contestId,
  ) as {
    data: ContestResponse | undefined;
    error: any;
    isLoading: boolean;
    refetch: () => void;
  };

  const {
    data: contestRole,
    error: errorContestRole,
    isLoading: isLoadingContestRole,
  } = useGetContestRoleQuery(contestId, {
    skip: !contestId,
  });

  const [activeTab, setActiveTab] = useState("overview");

  // Determine user role based on API response
  const determineUserRole = (): UserRole => {
    return contestRole == 0
      ? "instructor"
      : contestRole == 1
        ? "participant"
        : "spectator";
  };

  const userRole = determineUserRole();

  const {
    data: teamResponse,
    isLoading: isLoadingTeam,
    error: errorTeam,
  } = useGetTeamForContestQuery(contestId, {
    skip: userRole !== "participant" || !contestId,
  });

  const teamId = teamResponse?.result?.id;

  // Auto-refresh data every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      refetch();
    }, 30000);

    return () => clearInterval(interval);
  }, [refetch]);

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return (
      <div className="container mx-auto flex min-h-[50vh] items-center justify-center p-4">
        <Card className="w-full max-w-md p-6 text-center">
          <AlertCircle className="mx-auto mb-4 h-12 w-12 text-destructive" />
          <h2 className="mb-2 text-xl font-bold">Error Loading Contest</h2>
          <p className="mb-4 text-muted-foreground">
            We couldn't load the contest data. Please try again later.
          </p>
          <Button onClick={() => refetch()}>Retry</Button>
        </Card>
      </div>
    );
  }

  if (!data?.result) {
    return (
      <div className="container mx-auto flex min-h-[50vh] items-center justify-center p-4">
        <Card className="w-full max-w-md p-6 text-center">
          <AlertCircle className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
          <h2 className="mb-2 text-xl font-bold">No Contest Data</h2>
          <p className="mb-4 text-muted-foreground">
            No contest data is available for this ID.
          </p>
          <Back />
        </Card>
      </div>
    );
  }

  const contest = data.result;
  // Determine if it's a team contest based on teamSize
  const isTeamContest = contest.teamSize > 1;

  // Parse dates safely
  const startTime = parseISO(contest.startTime);
  const endTime = parseISO(contest.endTime);
  const now = new Date();

  const isContestActive = isAfter(now, startTime) && isBefore(now, endTime);
  const isContestUpcoming = isBefore(now, startTime);

  const contestStatus = isContestUpcoming
    ? "upcoming"
    : isContestActive
      ? "active"
      : "completed";

  return (
    <div className="container mx-auto space-y-6 p-4">
      <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex-1"
        >
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-bold">{contest.name}</h1>
            <Badge
              variant={
                contestStatus === "active"
                  ? "default"
                  : contestStatus === "upcoming"
                    ? "secondary"
                    : "outline"
              }
              className="ml-2"
            >
              {contestStatus === "active" && <Clock className="mr-1 h-3 w-3" />}
              {contestStatus === "active"
                ? "IN PROGRESS"
                : contestStatus === "upcoming"
                  ? "INCOMING"
                  : "COMPLETED"}
            </Badge>
          </div>
          <p className="mt-1 text-muted-foreground">
            Organized by{" "}
            <span className="font-medium">{contest.author.name}</span> •{" "}
            {contest.problems?.length || 0}{" "}
            {contest.problems?.length === 1 ? "Problem" : "Problems"}
          </p>
        </motion.div>

        <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
          <Badge
            variant="outline"
            className="flex items-center gap-1 px-3 py-1 text-sm"
          >
            {isTeamContest ? (
              <>
                <Users className="h-3.5 w-3.5" />
                <span>Team Contest ({contest.teamSize} members)</span>
              </>
            ) : (
              <>
                <User className="h-3.5 w-3.5" />
                <span>Individual Contest</span>
              </>
            )}
          </Badge>

          {/* Role indicator badge */}
          <Badge
            variant="secondary"
            className="flex items-center gap-1 px-3 py-1 text-sm"
          >
            {userRole === "participant" ? (
              <>
                <User className="h-3.5 w-3.5" />
                <span>Participant View</span>
              </>
            ) : userRole === "instructor" ? (
              <>
                <Award className="h-3.5 w-3.5" />
                <span>Instructor View</span>
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" />
                <span>Spectator View</span>
              </>
            )}
          </Badge>
        </div>
      </div>

      {/* Show exam mode for participants */}
      {userRole === "participant" && isContestActive && (
        <ExamMode
          contestId={contestId}
          teamId={teamId}
          endTime={contest?.endTime}
        />
      )}

      {isContestActive && <ContestTimer endTime={contest.endTime} />}

      <Tabs
        defaultValue="overview"
        value={activeTab}
        onValueChange={setActiveTab}
        className="w-full"
      >
        <TabsList className="grid w-full grid-cols-3 md:inline-flex md:w-auto">
          <TabsTrigger value="overview" className="gap-1.5">
            <Trophy className="hidden h-4 w-4 sm:block" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="leaderboard" className="gap-1.5">
            <Award className="hidden h-4 w-4 sm:block" />
            Leaderboard
          </TabsTrigger>
          {userRole === "instructor" && (
            <TabsTrigger value="analytics" className="gap-1.5">
              <BarChart3 className="hidden h-4 w-4 sm:block" />
              Analytics
            </TabsTrigger>
          )}
          {userRole === "instructor" && (
            <TabsTrigger value="cheatMonitor" className="gap-1.5">
              <AlertCircle className="hidden h-4 w-4 sm:block" />
              Cheat Monitor
            </TabsTrigger>
          )}
        </TabsList>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            <TabsContent value="overview" className="mt-6">
              <ContestStats
                contest={{
                  id: contest.id,
                  name: contest.name,
                  startTime: contest.startTime,
                  endTime: contest.endTime,
                  status: contest.status.toLowerCase(),
                  totalTeams: 0, // This would come from a different API call
                  totalParticipants: 0, // This would come from a different API call
                  totalSubmissions: 0, // This would come from a different API call
                  teamSize: contest.teamSize,
                  landingPageFileName: contest.landingPageFileName,
                  createdBy: {
                    id: contest.author.id,
                    name: contest.author.name,
                  },
                }}
                role={userRole}
              />
            </TabsContent>

            <TabsContent value="leaderboard" className="mt-6">
              <LeaderboardTable
                contestId={contestId}
                isTeamContest={isTeamContest}
              />
            </TabsContent>

            {userRole === "instructor" && (
              <TabsContent value="analytics" className="mt-6">
                <ContestAnalytics contestId={contestId} />
              </TabsContent>
            )}
            {userRole === "instructor" && (
              <TabsContent value="cheatMonitor" className="mt-6">
                <CheatMonitor contestId={contestId} />
              </TabsContent>
            )}
          </motion.div>
        </AnimatePresence>
      </Tabs>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="container mx-auto w-full space-y-8">
      <div className="flex w-full flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div className="w-[300px] flex-1">
          <Skeleton className="mb-2 h-10 w-full" />
          <Skeleton className="h-5 w-full" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-9 w-32" />
          <Skeleton className="h-9 w-32" />
        </div>
      </div>

      <Skeleton className="h-24 w-full" />

      <div>
        <Skeleton className="mb-6 h-10 w-64" />
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      </div>

      <Skeleton className="h-[500px] w-full" />
    </div>
  );
}
