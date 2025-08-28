"use client";
import Back from "@/components/core/common/back";
import { Badge } from "@/components/core/common/badge";
import { Button } from "@/components/core/common/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/core/common/dialog";
import { Skeleton } from "@/components/core/common/skeleton";
import { BUCKET_TYPE } from "@/settings/bucketType";
import { useGetContestByIdQuery } from "@/store/queries/contest";
import { useDownloadFileQuery } from "@/store/queries/minioStorage";
import {
  useGetTeamForContestQuery,
  useRegisterContestMutation,
} from "@/store/queries/team";
import formatDateTime from "@/utils/dateTime";
import { CalendarDays, Clock, Share2, Users } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import { toast } from "sonner";
import RegistrationForm from "./registration-form";
import TeamCreateForm from "./team-create-form";
import { useSelector } from "react-redux";
import { RootState } from "@/store";

interface ContestDetail {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  status: string;
  contestAuthorId: string;
  teamSize: number;
  registrationDeadline: string;
}

export default function ContestDetailModule() {
  const router = useRouter();
  const { id } = useParams();
  const contestId = Array.isArray(id) ? id[0] : id;

  const scope = useSelector((state: RootState) => state.user.scope);
  const isInstructor = scope?.some((s) => s.startsWith("Instructor_"));

  const [registrationMode, setRegistrationMode] = useState<
    "Individual" | "TeamCreate" | "TeamRegister" | null
  >(null);

  // State to control whether we should render the content
  const [shouldRender, setShouldRender] = useState(false);
  const [isChecking, setIsChecking] = useState(true);
  const timeCheckCompleted = useRef(false);

  const {
    data: contestData,
    isLoading: isContestLoading,
    error: contestError,
  } = useGetContestByIdQuery(contestId, { skip: !contestId });

  const contest = contestData?.result || null;
  const landingPageFileName = contest?.landingPageFileName || "";

  const {
    data: markdownData,
    isLoading: isMarkdownLoading,
    error: markdownError,
  } = useDownloadFileQuery(
    {
      bucketName: BUCKET_TYPE.CONTESTS,
      objectName: landingPageFileName,
    },
    { skip: !landingPageFileName || !shouldRender },
  );

  const [markdownContent, setMarkdownContent] = useState("");
  const [timeLeft, setTimeLeft] = useState("");
  const [isRegistrationOpen, setIsRegistrationOpen] = useState(false);
  const [registrationComplete, setRegistrationComplete] = useState(false);

  // Check contest timing and decide whether to render or redirect
  useEffect(() => {
    if (isContestLoading || !contest || timeCheckCompleted.current) return;

    timeCheckCompleted.current = true;

    const now = new Date();
    const start = new Date(contest.startTime);
    const end = new Date(contest.endTime);
    const registrationDeadline = new Date(contest.registrationDeadline);

    if ((now >= start && now <= end) || now > end) {
      router.replace(`${id}/dashboard`);
      return;
    }

    // If we get here, we should render the contest details
    setShouldRender(true);
    setIsChecking(false);
  }, [contest, contestId, router, isContestLoading]);

  useEffect(() => {
    if (markdownData && shouldRender) {
      markdownData.text().then(setMarkdownContent);
    }
  }, [markdownData, shouldRender]);

  useEffect(() => {
    if (!contest || !shouldRender) return;

    const timer = setInterval(() => {
      const now = new Date().getTime();
      const start = new Date(contest.startTime).getTime();
      const distance = start - now;

      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor(
        (distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60),
      );
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      setTimeLeft(`${days}d ${hours}h ${minutes}m ${seconds}s`);
    }, 1000);

    return () => clearInterval(timer);
  }, [contest, contestId, router, shouldRender]);

  const {
    data: teamData,
    isLoading: isTeamLoading,
    refetch: refetchTeam,
  } = useGetTeamForContestQuery(contestId, { skip: !contestId });

  const [registerContest] = useRegisterContestMutation();

  const team = teamData?.result || null;
  const acceptedCount =
    team?.involvements?.filter(
      (i: { status: string }) => i.status === "Accepted",
    ).length ?? 0;

  const handleRegisterClick = (
    mode: "Individual" | "TeamCreate" | "TeamRegister",
  ) => {
    setRegistrationMode(mode);
    setIsRegistrationOpen(true);
  };

  const handleRegistrationComplete = () => {
    setIsRegistrationOpen(false);
    setRegistrationComplete(true);
  };

  let buttonContent: React.ReactNode = null;


  if (!isInstructor && contest) {
    if (contest.participantType === "Individual") {
      if (!team) {
        buttonContent = (
          <Button
            onClick={() => handleRegisterClick("Individual")}
            disabled={contest.status === "Closed"}
          >
            Register Now
          </Button>
        );
      } else {
        buttonContent = <Badge className="bg-green-500">Registered</Badge>;
      }
    } else {
      if (!team) {
        buttonContent = (
          <Button
            onClick={() => handleRegisterClick("TeamCreate")}
            disabled={contest.status === "Closed"}
          >
            Register Now
          </Button>
        );
      } else if (team.contestRegistrationStatus !== "None") {
        buttonContent = <Badge className="bg-green-500">Registered</Badge>;
      } else if (acceptedCount < contest.teamSize) {
        buttonContent = (
          <Button onClick={() => router.push(`/teams/${team.id}`)}>
            Manage Team
          </Button>
        );
      } else {
        buttonContent = (
          <Button onClick={() => handleRegisterClick("TeamRegister")}>
            Register Now ({team.name})
          </Button>
        );
      }
    }
  }
  

  // Show loading skeleton while checking contest timing or loading contest data
  if (isChecking || isContestLoading) {
    return (
      <div className="min-h-screen w-full bg-background p-6 text-foreground">
        <div className="mx-auto w-full">
          {/* Header skeleton */}
          <div className="mb-6 flex w-full items-center justify-between">
            <div className="flex items-center gap-4">
              <Skeleton className="h-9 w-32" />
            </div>
            <Skeleton className="h-9 w-24" />
          </div>

          {/* Main content skeleton */}
          <div className="mb-6 w-full rounded-lg bg-card p-6 shadow-lg">
            {/* Title and buttons area */}
            <div className="mb-4 flex w-full items-start justify-between">
              <div className="w-2/3">
                <Skeleton className="mb-2 h-10 w-3/4" />
                <Skeleton className="mb-2 h-5 w-1/2" />
                <div className="mb-2 flex gap-2">
                  <Skeleton className="h-6 w-20" />
                  <Skeleton className="h-6 w-24" />
                </div>
              </div>
              <Skeleton className="h-10 w-32" />
            </div>

            {/* Countdown timer skeleton */}
            <Skeleton className="mb-4 h-8 w-48" />

            {/* Contest details grid skeleton */}
            <div className="mb-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
              {[...Array(4)].map((_, index) => (
                <div key={index} className="flex items-center">
                  <Skeleton className="mr-2 h-5 w-5 rounded-full" />
                  <div className="w-full">
                    <Skeleton className="mb-1 h-5 w-24" />
                    <Skeleton className="h-5 w-full" />
                  </div>
                </div>
              ))}
            </div>

            {/* Registration deadline box skeleton */}
            <div className="mb-6 rounded-lg border bg-card/50 p-4">
              <Skeleton className="mb-2 h-6 w-48" />
              <Skeleton className="h-5 w-64" />
            </div>

            {/* Markdown content skeleton */}
            <div className="mt-4 space-y-3">
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-5/6" />
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-2/3" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Show error state
  if (contestError || !contest) {
    return (
      <div className="flex h-screen items-center justify-center">
        Contest not found
      </div>
    );
  }

  // If we shouldn't render the content (redirecting), show a loading state
  if (!shouldRender) {
    return (
      <div className="min-h-screen w-full bg-background p-6 text-foreground">
        <div className="mx-auto flex h-[80vh] w-full items-center justify-center">
          <div className="text-center">
            <Skeleton className="mx-auto mb-4 h-8 w-48" />
            <p className="text-muted-foreground">
              Redirecting to the appropriate page...
            </p>
          </div>
        </div>
      </div>
    );
  }

  const getDuration = (start: string, end: string) => {
    const duration = new Date(end).getTime() - new Date(start).getTime();
    const hours = Math.floor(duration / (1000 * 60 * 60));
    const minutes = Math.floor((duration % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  // Only render the contest details if we've confirmed we should
  return (
    <div className="min-h-screen bg-background p-6 text-foreground">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Back text="Back to Contests" />
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              navigator.clipboard
                .writeText(window.location.href)
                .then(() => toast.success("URL copied to clipboard!"))
                .catch(() => toast.error("Failed to copy URL."));
            }}
          >
            <Share2 className="mr-2 h-4 w-4" />
            Share
          </Button>
        </div>

        <div className="mb-6 rounded-lg bg-card p-6 shadow-lg">
          <div className="mb-4 flex items-start justify-between">
            <div>
              <h1 className="mb-2 text-4xl font-bold">{contest.name}</h1>
              <div className="mb-2 flex items-center">
                <span className="text-sm text-muted-foreground">
                  Organized by: {contest.author.name}
                </span>
              </div>
              <div className="mb-2">
                <Badge className="mr-2 bg-primary">{contest.status}</Badge>
                <Badge variant="outline">
                  {contest.participantType} Contest
                </Badge>
              </div>
            </div>
            <div className="flex flex-col items-end gap-2">{buttonContent}</div>
          </div>

          <div className="mb-4 text-2xl font-semibold text-primary">
            {contest.status === "ComingSoon"
              ? `Starts in: ${timeLeft}`
              : contest.status}
          </div>
          <div className="mb-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            <div className="flex items-center">
              <CalendarDays className="mr-2 h-5 w-5 text-primary" />
              <div>
                <p className="font-semibold">Start Time</p>
                <p>{formatDateTime(contest.startTime)}</p>
              </div>
            </div>
            <div className="flex items-center">
              <CalendarDays className="mr-2 h-5 w-5 text-primary" />
              <div>
                <p className="font-semibold">End Time</p>
                <p>{formatDateTime(contest.endTime)}</p>
              </div>
            </div>
            <div className="flex items-center">
              <Clock className="mr-2 h-5 w-5 text-primary" />
              <div>
                <p className="font-semibold">Duration</p>
                <p>{getDuration(contest.startTime, contest.endTime)}</p>
              </div>
            </div>
            <div className="flex items-center">
              <Users className="mr-2 h-5 w-5 text-primary" />
              <div>
                <p className="font-semibold">Team Size</p>
                <p>
                  {contest.teamSize}{" "}
                  {contest.teamSize === 1 ? "person" : "people"}
                </p>
              </div>
            </div>
          </div>
          <div className="rounded-lg border bg-card/50 p-4">
            <h3 className="mb-2 text-xl font-semibold">
              Registration Deadline
            </h3>
            <p>{formatDateTime(contest.registrationDeadline)}</p>
          </div>
          <div className="mt-4">
            {isMarkdownLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-5/6" />
              </div>
            ) : markdownError ? (
              <p>Failed to load contest description.</p>
            ) : (
              <ReactMarkdown
                rehypePlugins={[rehypeRaw]}
                className="prose prose-stone dark:prose-invert"
              >
                {markdownContent}
              </ReactMarkdown>
            )}
          </div>
        </div>
      </div>
      {/* Registration Dialog */}
      <Dialog open={isRegistrationOpen} onOpenChange={setIsRegistrationOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Register for {contest.name}</DialogTitle>
            <DialogDescription>
              {registrationMode === "TeamCreate"
                ? `Create or join a team to participate. Teams must have exactly ${contest.teamSize} members.`
                : "Confirm your registration for this contest."}
            </DialogDescription>
          </DialogHeader>

          {registrationMode === "TeamCreate" ? (
            <TeamCreateForm
              contestId={contest.id}
              onComplete={handleRegistrationComplete}
            />
          ) : (
            <RegistrationForm
              onComplete={async () => {
                try {
                  const response = await registerContest({
                    contestId,
                    teamId:
                      registrationMode === "TeamRegister"
                        ? team?.id
                        : undefined,
                    isInvidual: registrationMode === "Individual",
                  }).unwrap();

                  if (!response.success) {
                    toast.error(`${response.message || "Registration failed"}`);
                    return;
                  }

                  toast.success("Registered successfully!");
                  handleRegistrationComplete();
                  refetchTeam();
                } catch (err) {
                  toast.error(
                    "Registration failed due to network or server error.",
                  );
                }
              }}
              onClose={() => setIsRegistrationOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
