"use client";

import { Button } from "@/components/core/common/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/core/common/card";
import { Input } from "@/components/core/common/input";
import { Label } from "@/components/core/common/label";
import { Textarea } from "@/components/core/common/textarea";
import { toast } from "@/components/core/common/use-toast";
import { useSendContestNotificationMutation } from "@/store/queries/notification";
import { Send } from "lucide-react";
import { FormEvent, useState } from "react";

interface ContestNotificationFormProps {
  contestId: string;
  contestName: string;
  onSuccess?: () => void;
}

export function ContestNotificationForm({
  contestId,
  contestName,
  onSuccess,
}: ContestNotificationFormProps) {
  const [sendContestNotification, { isLoading }] =
    useSendContestNotificationMutation();

  const [subject, setSubject] = useState(`Update about ${contestName}`);
  const [message, setMessage] = useState("");

  const [errors, setErrors] = useState({
    subject: "",
    message: "",
  });

  const validateForm = () => {
    const newErrors = {
      subject: "",
      message: "",
    };
    let isValid = true;

    if (!subject || subject.length < 5 || subject.length > 100) {
      newErrors.subject =
        "Subject must be at least 5 characters and less than 100 characters";
      isValid = false;
    }

    if (!message || message.length < 10 || message.length > 255) {
      newErrors.message =
        "Message must be at least 10 characters and less than 255 characters";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      await sendContestNotification({
        contestId,
        subject,
        message,
      }).unwrap();

      toast({
        title: "Notification sent",
        description: "Successfully sent notification to participants.",
      });

      setSubject(`Update about ${contestName}`);
      setMessage("");

      onSuccess?.();
    } catch (error) {
      console.error("Failed to send notification:", error);
      toast({
        title: "Error",
        description: "Failed to send notification. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Send Notification to Participants</CardTitle>
        <CardDescription>
          Notify participants about important updates for {contestName}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="subject">Subject</Label>
          <Input
            id="subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Notification subject"
          />
          {errors.subject && (
            <p className="text-sm text-destructive">{errors.subject}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="message">Message</Label>
          <Textarea
            id="message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Enter your message to participants"
            className="min-h-32"
          />
          {errors.message && (
            <p className="text-sm text-destructive">{errors.message}</p>
          )}
        </div>
      </CardContent>
      <CardFooter>
        <Button type="button" onClick={handleSubmit} disabled={isLoading}>
          {isLoading ? (
            <>Sending...</>
          ) : (
            <>
              <Send className="mr-2 h-4 w-4" />
              Send Notification
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
