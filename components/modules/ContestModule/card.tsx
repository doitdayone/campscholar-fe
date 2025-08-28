"use client";

import { Card, CardContent } from "@/components/core/common/card";
import { motion } from "framer-motion";
import { CalendarDays, Clock, Code, User2, Users } from "lucide-react";
import { useRouter } from "next/navigation";
export function ContestCard({ contest }: { contest: any }) {
  const now = new Date();
  const startDate = new Date(contest.startTime);
  const endDate = new Date(contest.endTime);
  const regDate = new Date(contest.registrationDeadline);
  const router = useRouter();
  const monthNames = [
    "JAN",
    "FEB",
    "MAR",
    "APR",
    "MAY",
    "JUN",
    "JUL",
    "AUG",
    "SEP",
    "OCT",
    "NOV",
    "DEC",
  ];

  const status = contest.status as "ComingSoon" | "InProgress" | "Closed";

  const statusStyles = {
    ComingSoon: {
      bg: "bg-gradient-to-br from-python via-javascript to-java",
      accentBg: "bg-typescript",
      shadow: "shadow-skyblue",
      iconColor: "text-python",
    },
    InProgress: {
      bg: "bg-gradient-to-br from-osu via-osubrown to-java",
      accentBg: "bg-javascript",
      shadow: "shadow-osu",
      iconColor: "text-osu",
    },
    Closed: {
      bg: "bg-gradient-to-br from-gray-500 via-gray-600 to-gray-700",
      accentBg: "bg-gray-400",
      shadow: "shadow-osublack",
      iconColor: "text-gray-400",
    },
  };

  const styles = statusStyles[status] ?? statusStyles["Closed"];
  const handleClick = () => {
    router.push(`/contest/${contest.id}`);
  };
  return (
    <motion.div
      animate={{ opacity: 1, y: 0 }}
      className="h-full"
      initial={{ opacity: 0, y: 20 }}
      transition={{ duration: 0.5 }}
      onClick={handleClick}
    >
      <Card
        className={`flex cursor-pointer overflow-hidden bg-white dark:bg-shadblack ${styles.shadow} group transition-all duration-300 hover:shadow-osublack`}
      >
        {/* Sidebar trái: Ngày & Trạng thái */}
        <motion.div
          className={`relative flex w-40 shrink-0 flex-col ${styles.bg} overflow-hidden text-white`}
          transition={{ type: "spring", stiffness: 300 }}
          whileHover={{ scale: 1.03 }}
        >
          <div className="absolute left-0 top-0 h-20 w-20 -translate-x-10 -translate-y-10 rounded-full bg-white/10" />
          <div className="absolute bottom-0 right-0 h-32 w-32 translate-x-16 translate-y-16 rounded-full bg-white/10" />

          <div className="relative z-10 flex h-full flex-col">
            <div className="py-3 text-center">
              <div className="text-2xl font-black tracking-wider">
                {monthNames[startDate.getMonth()]}
              </div>
            </div>

            <div className="flex flex-grow flex-col items-center justify-center px-4 py-6">
              <div className="mb-2 text-7xl font-extrabold leading-none drop-shadow-md">
                {startDate.getDate()}
              </div>
              <div className="text-lg font-semibold tracking-wider">
                {startDate
                  .toLocaleDateString("default", { weekday: "short" })
                  .toUpperCase()}
              </div>
            </div>

            <div
              className={`${styles.accentBg} mx-4 mb-4 flex items-center justify-center rounded-md px-3 py-2 text-center`}
            >
              <Clock className="mr-2 h-4 w-4" />
              <div className="text-sm font-bold">
                {startDate.toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </div>
            </div>

            <div
              className={`py-3 text-center ${status === "InProgress" ? "animate-pulse" : ""}`}
            >
              <div className="text-sm font-bold uppercase tracking-widest">
                {status}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Phần nội dung bên phải */}
        <CardContent className="flex-1 space-y-3 p-6 dark:bg-shadblack">
          <h2 className="line-clamp-1 text-2xl font-bold text-gray-800 transition-colors duration-300 group-hover:text-osu dark:text-white">
            {contest.name}
          </h2>
          {/* Info dưới */}
          <div className="grid grid-cols-1 gap-y-3 pt-2 text-[15px] text-gray-600 dark:text-gray-300 md:grid-cols-2">
            {[
              {
                icon: <Clock className={`h-5 w-5 ${styles.iconColor}`} />,
                label: "Start Time",
                value: startDate.toLocaleDateString(),
                tooltip: startDate.toLocaleString(),
              },
              {
                icon: <Clock className={`h-5 w-5 ${styles.iconColor}`} />,
                label: "End Time",
                value: endDate.toLocaleDateString(),
                tooltip: endDate.toLocaleString(),
              },
              {
                icon: (
                  <CalendarDays className={`h-5 w-5 ${styles.iconColor}`} />
                ),
                label: "Register Deadline",
                value: regDate.toLocaleDateString(),
                tooltip: regDate.toLocaleString(),
              },
              {
                icon: <Users className={`h-5 w-5 ${styles.iconColor}`} />,
                label: "Team size",
                value: contest.teamSize,
              },
              {
                icon: <User2 className={`h-5 w-5 ${styles.iconColor}`} />,
                label: "Type",
                value: contest.participantType,
              },
              {
                icon: <Code className={`h-5 w-5 ${styles.iconColor}`} />,
                label: "Problems",
                value: contest.totalProblems,
              },
              {
                icon: <User2 className={`h-5 w-5 ${styles.iconColor}`} />,
                label: "Author",
                value: contest.author?.name,
              },
            ].map((item, index) => (
              <div
                key={index}
                className="grid grid-cols-[auto,1fr] items-start gap-x-3"
                title={item.tooltip}
              >
                {item.icon}
                <div>
                  <div className="font-medium">{item.label}:</div>
                  <div className="font-semibold">{item.value}</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
