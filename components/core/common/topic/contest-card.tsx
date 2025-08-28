"use client";

import {
  ChevronDownIcon,
  CircleIcon,
  PersonIcon,
  PlusIcon,
} from "@radix-ui/react-icons";
import { CalendarDays, Clock, PinIcon } from "lucide-react";

import { Button } from "../button";
import { MagicCard } from "../problem/magic-card";
import { BorderBeam } from "../problem/magic-border";

import { cn } from "@/utils/cn";
import { Separator } from "@/components/core/common/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/core/common/dropdown-menu";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/core/common/card";

type TopicCardProps = {
  className?: string;
  topic: any;
  joinTopic?: (id: number) => void;
  mock?: boolean;
  isJoined?: boolean;
};

const desDummy =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit Lorem ipsum dolor sit amet, consectetur adipiscing elit.";
export function TopicCard({
  className,
  topic,
  isJoined,
  joinTopic,
  mock,
}: TopicCardProps) {
  const topicName = topic?.name;
  const topicDescription = desDummy;
  return (
    <Card className="relative max-w-[105%]">
      {isJoined && (
        <BorderBeam
          className="pointer-events-none absolute inset-0 z-10 rounded-xl"
          delay={9}
          duration={12}
          size={250}
        />
      )}
      <MagicCard>
        <CardHeader className="grid grid-cols-[1fr_auto] items-start gap-4 space-y-0">
          <div className="space-y-4">
            <CardTitle className="line-clamp-2 min-h-[40px] leading-5">
              {topicName}
            </CardTitle>
            <CardDescription className="line-clamp-3 min-h-[64px]">
              <div className="grid grid-cols-1 gap-y-3 pt-2 text-[15px] text-gray-600 dark:text-gray-300">
                {[
                  {
                    icon: <Clock className="h-5 w-5" />,
                    label: "Start Time",
                    value: new Date(topic.startTime).toLocaleDateString(),
                    tooltip: new Date(topic.startTime).toLocaleString(),
                  },
                  {
                    icon: <Clock className="h-5 w-5" />,
                    label: "End Time",
                    value: new Date(topic.endTime).toLocaleDateString(),
                    tooltip: new Date(topic.endTime).toLocaleString(),
                  },
                  {
                    icon: (
                      <CalendarDays className={`h-5 w-5`} />
                    ),
                    label: "Register Deadline",
                    value: new Date(topic.registrationDeadline).toLocaleDateString(),
                    tooltip: new Date(topic.registrationDeadline).toLocaleString(),
                  },
                ].map((item, index) => (
                  <div
                    key={index}
                    className="grid grid-cols-[auto,1fr] items-start gap-x-3"
                    title={item.tooltip}
                  >
                    {item.icon}
                    <div className="font-semibold">
                      <span className="font-medium">{item.label}:</span>{" "}
                      {item.value}
                    </div>
                  </div>
                ))}
              </div>
            </CardDescription>
          </div>
          <div
            className={cn(
              "flex w-full items-center rounded-md bg-secondary text-secondary-foreground",
              {
                hidden: mock,
              },
            )}
          >
            <Separator className="h-[20px]" orientation="vertical" />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button className="px-2 shadow-none" variant="secondary">
                  <ChevronDownIcon className="h-4 w-4 text-secondary-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                forceMount
                align="end"
                alignOffset={-5}
                className="w-[200px]"
              >
                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => joinTopic && joinTopic(topic.id)}
                >
                  Join Topic
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <PinIcon className="mr-2 h-4 w-4" /> Pin
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <PlusIcon className="mr-2 h-4 w-4" /> Custom
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>
        <CardContent className="w-full">
          <div className="flex flex-row items-center gap-6 text-sm text-muted-foreground">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
              <div className="flex flex-row items-center">
                <p>{topic?.totalProblems} Problems</p>
              </div>
              <div className="flex items-center">
                <PersonIcon className="mr-1 h-3 w-3" />
                <p>{topic?.teamSize} Participants</p>
              </div>
              <div className="flex items-center" />
            </div>
          </div>
        </CardContent>
      </MagicCard>
    </Card>
  );
}

export function TopicGrid({ topics, onJoin }: any) {
  return (
    <div className="grid w-full grid-cols-2 gap-4">
      {topics?.map((topic: any) => (
        <TopicCard key={topic.id} joinTopic={onJoin} topic={topic} />
      ))}
    </div>
  );
}
