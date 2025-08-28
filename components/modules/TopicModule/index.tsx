"use client";
import { Button } from "@/components/core/common/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/core/common/dialog";
import { Input } from "@/components/core/common/input";
import { Switch } from "@/components/core/common/switch";
import ColumnsTopic from "@/components/core/common/topic/columns-topic";
import DataTableTopic from "@/components/core/common/topic/table-topic";
import { useUpdateTopicMutation } from "@/store/queries/topic";
import { Label } from "@radix-ui/react-label";
import { motion } from "framer-motion";
import { AlertTriangle, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

function TopicModule() {
  const [isOpen, setIsOpen] = useState(false);
  const [topicName, setTopicName] = useState("");
  const [isExamMode, setIsExamMode] = useState(false);
  const [createTopic, { isLoading }] = useUpdateTopicMutation();
  const router = useRouter();
  const [tableKey, setTableKey] = useState(0);
  const [isConfirm, setIsConfirm] = useState(false);
  const [createdTopicId, setCreatedTopicId] = useState<string | null>(null);

  const handleCreateTopic = async () => {
    if (!topicName.trim()) {
      toast.error("Topic name is required!");
      return;
    }

    try {
      const payload: { name: string; isExamMode: boolean } = {
        name: topicName,
        isExamMode: isExamMode,
      };

      const response = await createTopic(payload).unwrap();
      const topicId = response?.result?.id;

      if (!topicId) {
        throw new Error("API response is invalid or missing 'id'");
      }

      setCreatedTopicId(topicId);
      setIsOpen(false);
      setTopicName("");
      setTableKey((prev) => prev + 1);
      setIsConfirm(true);
    } catch (error) {
      console.error("Failed to create topic:", error);
      toast.error("Failed to create topic. Please try again.");
    }
  };

  return (
    <>
      <div className="mx-8 w-full max-w-7xl flex-1 flex-col space-y-4 p-8 md:flex">
        <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-3">
          <div className="col-span-1 h-full md:col-span-4">
            <motion.div
              className="mb-6 flex flex-col items-center justify-between md:flex-row"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h1 className="mb-4 text-3xl font-bold md:mb-0">Topic</h1>
              <Button
                onClick={() => setIsOpen(true)}
                className="flex items-center gap-2"
              >
                <Plus className="h-4 w-4" />
                <span>Create Topic</span>
              </Button>
              <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create New Topic</DialogTitle>
                  </DialogHeader>
                  <div className="flex flex-col gap-4 py-4">
                    <div>
                      <Input
                        placeholder="Enter topic name"
                        value={topicName}
                        onChange={(e) => setTopicName(e.target.value)}
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <Label
                          htmlFor="examMode"
                          className="text-sm font-medium"
                        >
                          Exam Mode
                        </Label>
                        <Switch
                          id="examMode"
                          checked={isExamMode}
                          onCheckedChange={setIsExamMode}
                        />
                      </div>
                      {isExamMode && (
                        <p className="text-xs text-muted-foreground">
                          Exam Mode topic can imported problems only once
                        </p>
                      )}
                    </div>
                  </div>

                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleCreateTopic} disabled={isLoading}>
                      {isLoading ? "Creating..." : "Create"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              <Dialog open={isConfirm} onOpenChange={setIsConfirm}>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                      <AlertTriangle className="h-5 w-5 text-orange-500" />
                      Confirm Redirect
                    </DialogTitle>
                  </DialogHeader>
                  <div className="py-4">
                    <p>
                      Do you want to navigate to the page to add problems to
                      this topic?
                    </p>
                  </div>
                  <DialogFooter className="sm:justify-end">
                    <Button
                      variant="outline"
                      onClick={() => setIsConfirm(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      className="bg-orange-500 text-white hover:bg-orange-600"
                      onClick={() => {
                        if (createdTopicId) {
                          router.push(
                            `/administration/topics/${createdTopicId}`,
                          );
                        } else {
                          console.error("Topic ID is missing!");
                        }
                      }}
                    >
                      Direct
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <DataTableTopic key={tableKey} columns={ColumnsTopic} />
            </motion.div>
          </div>
        </div>
      </div>
    </>
  );
}

export default TopicModule;
