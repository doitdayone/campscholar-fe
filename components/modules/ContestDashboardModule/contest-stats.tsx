"use client"

import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/core/common/card"
import { format, parseISO } from "date-fns"
import { Users, CheckCircle2, Clock, Trophy, Target, BookOpen } from "lucide-react"
import { Progress } from "@/components/core/common/progress"
import { Badge } from "@/components/core/common/badge"
import { useDownloadFileQuery } from "@/store/queries/minioStorage"
import { BUCKET_TYPE } from "@/settings/bucketType"
import ReactMarkdown from "react-markdown"
import { useEffect, useState } from "react"
import rehypeRaw from "rehype-raw"

export default function ContestStats({ contest, role }: { contest: any; role: string }) {
  const isTeamContest = contest.participantType === 1

  // Simplified statistics with meaningful values
  const statsData = {
    totalParticipants: isTeamContest ? 32 : 128,
    participantsWithSubmissions: isTeamContest ? 28 : 112,
    totalSubmissions: 486,
    averageScore: 68.5,
    highestScore: 95,
    averageSolveTime: "42 minutes",
    difficultyDistribution: [
      { level: "Easy", count: 2, percentage: 33, color: "bg-green-500" },
      { level: "Medium", count: 3, percentage: 50, color: "bg-amber-500" },
      { level: "Hard", count: 1, percentage: 17, color: "bg-red-500" },
    ],
    topPerformers: Array.from({ length: 5 }, (_, i) => ({
      id: `performer-${i + 1}`,
      name: isTeamContest ? `Team Alpha ${i + 1}` : `John Doe ${i + 1}`,
      score: 95 - i * 5,
      problemsSolved: 6 - Math.min(i, 5),
      totalProblems: 6,
      submissions: 15 - i,
      solveTime: `${Math.floor(Math.random() * 60) + 30}m`
    })),
  }

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: i * 0.1,
        duration: 0.5,
      },
    }),
  }
  
  //contest?.landingPageFileName || "";
    const landingPageFileName = contest.landingPageFileName;
  
    const {
      data: markdownData,
      isLoading: isMarkdownLoading,
      error: markdownError,
    } = useDownloadFileQuery(
      {
        bucketName: BUCKET_TYPE.CONTESTS,
        objectName: landingPageFileName,
      },
      { skip: !landingPageFileName },
    );

    const [markdownContent, setMarkdownContent] = useState("");
    const [timeLeft, setTimeLeft] = useState("");
  
    useEffect(() => {
      if (markdownData) {
        markdownData.text().then(setMarkdownContent);
      }
    }, [markdownData]);
    
  return (
    <div className="space-y-8">
      
      <div className="w-full">
        {/* Contest Information */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          <Card className="w-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
          <div className="mt-4 w-full">
            {isMarkdownLoading ? (
              <p>Loading...</p>
            ) : markdownError ? (
              <p>Failed to load contest description.</p>
            ) : (
              <ReactMarkdown
                rehypePlugins={[rehypeRaw]}
                className="w-full mx-auto prose prose-stone dark:prose-invert"
              >
                {markdownContent}
              </ReactMarkdown>
            )}
          </div>
            </CardContent>
          </Card>
        </motion.div>

      </div>
    </div>
  )
}

