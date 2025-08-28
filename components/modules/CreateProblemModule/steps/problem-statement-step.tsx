"use client"

import { useState } from "react"
import type { UseFormReturn } from "react-hook-form"
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/core/common/form"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/core/common/tabs"
import { Edit3, Sparkles } from "lucide-react"
import IntelligentForm from "../intelligent-form"
import { toast } from "@/components/core/common/use-toast"
import Editor from "@/components/core/common/editor/rich-text/editor"

interface ProblemStatementStepProps {
  form: UseFormReturn<any>
}

export default function ProblemStatementStep({ form }: ProblemStatementStepProps) {
  const [editorMode, setEditorMode] = useState<"standard" | "intelligent">("standard")

  const handleGenerateMarkdown = (markdown: string) => {
    form.setValue("prompt", markdown, { shouldValidate: true })
    toast({
      title: "Applied Successfully",
      description: "The problem descriptions have been applied to the editor."
    })
  }

  return (
    <div className="space-y-6">
      <FormField
        control={form.control}
        name="prompt"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Problem Statement</FormLabel>
            <Tabs
              defaultValue="standard"
              value={editorMode}
              onValueChange={(value) => setEditorMode(value as "standard" | "intelligent")}
              className="w-full"
            >
              <TabsList className="grid w-full grid-cols-2 mb-4">
                <TabsTrigger value="standard">
                  <Edit3 className="h-4 w-4 mr-2" />
                  Standard Editor
                </TabsTrigger>
                <TabsTrigger value="intelligent">
                  <Sparkles className="h-4 w-4 mr-2" />
                  Intelligent Form
                </TabsTrigger>
              </TabsList>

              <TabsContent value="standard" className="mt-0">
                <FormControl>
                  <Editor
                    content={field.value}
                    placeholder="Enter the problem statement here..."
                    onChange={(value) => field.onChange(value)}
                  />
                </FormControl>
              </TabsContent>

              <TabsContent value="intelligent" className="mt-0">
                <IntelligentForm onGenerateMarkdown={handleGenerateMarkdown} currentMarkdown={field.value} />
              </TabsContent>
            </Tabs>
            <FormDescription>Write a clear problem statement with examples and constraints</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  )
}

