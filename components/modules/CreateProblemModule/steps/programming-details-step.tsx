"use client";

import type { UseFormReturn } from "react-hook-form";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/core/common/form";
import { Input } from "@/components/core/common/input";
import { Textarea } from "@/components/core/common/textarea";
import { Badge } from "@/components/core/common/badge";
import { Clock, Code, HardDrive } from "lucide-react";
import { Checkbox } from "@/components/core/common/checkbox";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/core/common/tabs";
import { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/core/common/card";
import { supportCodeLanguage } from "@/types/code-language-supporting";

interface ProgrammingDetailsStepProps {
  form: UseFormReturn<any>;
}

export default function ProgrammingDetailsStep({
  form,
}: ProgrammingDetailsStepProps) {
  const [templateMode, setTemplateMode] = useState<"dsl" | "preview">("dsl");
  const supportedLanguages = form.watch("supportedLanguages") || [];
  const templateCode = form.watch("templateCode") || "";

  const handleLanguageChange = (languageId: string, checked: boolean) => {
    const currentLanguages = [...supportedLanguages];

    if (checked) {
      if (!currentLanguages.includes(languageId)) {
        form.setValue("supportedLanguages", [...currentLanguages, languageId], {
          shouldValidate: true,
        });
      }
    } else {
      form.setValue(
        "supportedLanguages",
        currentLanguages.filter((id) => id !== languageId),
        { shouldValidate: true },
      );
    }
  };

  // Generate template code preview based on DSL
  const generateTemplatePreview = (dsl: string, languageId: string) => {
    if (!dsl) return "// No template code provided";

    const functionName = dsl.match(/function\s+(\w+)/)?.[1] || "solution";
    const params = dsl.match(/params:\s*$$(.*?)$$/)?.[1] || "";
    const returnType = dsl.match(/returns:\s*(\w+)/)?.[1] || "void";

    const language =
      supportCodeLanguage.find((lang) => lang.id === languageId)?.name || "";

    switch (language) {
      case "javascript":
        return `/**
 * @param {${params
   .split(",")
   .map((p) => {
     const [name, type] = p.trim().split(":");
     return `${type || "any"}`;
   })
   .join(", ")}}
 * @return {${returnType}}
 */
function ${functionName}(${params
          .split(",")
          .map((p) => p.trim().split(":")[0])
          .join(", ")}) {
  // Your code here
}`;
      case "python":
        return `def ${functionName}(${params
          .split(",")
          .map((p) => p.trim().split(":")[0])
          .join(", ")}):
    # Your code here
    pass`;
      case "java":
        return `public class Solution {
    public ${returnType} ${functionName}(${params
      .split(",")
      .map((p) => {
        const [name, type] = p.trim().split(":");
        return `${type || "Object"} ${name}`;
      })
      .join(", ")}) {
        // Your code here
    }
}`;
      case "cpp":
        return `${returnType} ${functionName}(${params
          .split(",")
          .map((p) => {
            const [name, type] = p.trim().split(":");
            return `${type || "auto"} ${name}`;
          })
          .join(", ")}) {
    // Your code here
}`;
      case "csharp":
        return `public class Solution {
    public ${returnType} ${functionName}(${params
      .split(",")
      .map((p) => {
        const [name, type] = p.trim().split(":");
        return `${type || "object"} ${name}`;
      })
      .join(", ")}) {
        // Your code here
    }
}`;
      default:
        return "// Select a language to see the template";
    }
  };

  return (
    <div className="space-y-6">
      <FormField
        control={form.control}
        name="supportedLanguages"
        render={() => (
          <FormItem>
            <FormLabel>Supported Languages</FormLabel>
            <FormControl>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                {supportCodeLanguage.map((language) => (
                  <div
                    key={language.id}
                    className="flex items-center space-x-2"
                  >
                    <Checkbox
                      id={`language-${language.id}`}
                      checked={supportedLanguages.includes(language.id)}
                      onCheckedChange={(checked) =>
                        handleLanguageChange(language.id, checked as boolean)
                      }
                    />
                    <label
                      htmlFor={`language-${language.id}`}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      <Badge variant="outline" className="font-mono">
                        {language.name} {language.version}
                      </Badge>
                    </label>
                  </div>
                ))}
              </div>
            </FormControl>
            <FormDescription>
              Select the programming languages that will be supported for this
              problem
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <div className="grid gap-6 md:grid-cols-2">
        <FormField
          control={form.control}
          name="timeLimit"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Time Limit (ms)</FormLabel>
              <FormControl>
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    {...field}
                    type="number"
                    placeholder="1000"
                    className="pl-10"
                  />
                </div>
              </FormControl>
              <FormDescription>
                Maximum execution time in milliseconds
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="memoryLimit"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Memory Limit (MB)</FormLabel>
              <FormControl>
                <div className="relative">
                  <HardDrive className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    {...field}
                    type="number"
                    placeholder="128"
                    className="pl-10"
                  />
                </div>
              </FormControl>
              <FormDescription>
                Maximum memory usage in megabytes
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <FormField
        control={form.control}
        name="templateCode"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Template Code</FormLabel>
            <Tabs
              defaultValue="dsl"
              value={templateMode}
              onValueChange={(value) =>
                setTemplateMode(value as "dsl" | "preview")
              }
              className="w-full"
            >
              <TabsList className="mb-4 grid w-full grid-cols-2">
                <TabsTrigger value="dsl">
                  <Code className="mr-2 h-4 w-4" />
                  DSL Editor
                </TabsTrigger>
                <TabsTrigger value="preview">
                  <Code className="mr-2 h-4 w-4" />
                  Code Preview
                </TabsTrigger>
              </TabsList>

              <TabsContent value="dsl" className="mt-0">
                <FormControl>
                  <div className="space-y-4">
                    <div className="rounded-md bg-muted p-4">
                      <h4 className="mb-2 text-sm font-medium">
                        DSL Syntax Guide
                      </h4>
                      <p className="mb-2 text-xs text-muted-foreground">
                        Use this simple DSL to define your function template:
                      </p>
                      <pre className="overflow-x-auto rounded border bg-background p-2 text-xs">
                        {`function functionName
params: (param1: type, param2: type)
returns: returnType

// Example:
function twoSum
params: (nums: number[], target: number)
returns: number[]`}
                      </pre>
                    </div>
                    <Textarea
                      {...field}
                      placeholder="Enter template code DSL..."
                      className="min-h-[150px] font-mono text-sm"
                    />
                  </div>
                </FormControl>
              </TabsContent>

              <TabsContent value="preview" className="mt-0">
                <div className="space-y-4">
                  {supportedLanguages.length > 0 ? (
                    supportedLanguages.map((languageId: any) => {
                      const language = supportCodeLanguage.find(
                        (lang) => lang.id === languageId,
                      );
                      return (
                        <Card key={languageId} className="overflow-hidden">
                          <CardHeader className="bg-muted px-4 py-2">
                            <CardTitle className="font-mono text-sm">
                              {language?.name} {language?.version}
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="p-0">
                            <pre className="overflow-x-auto p-4 font-mono text-sm">
                              {generateTemplatePreview(
                                templateCode,
                                languageId,
                              )}
                            </pre>
                          </CardContent>
                        </Card>
                      );
                    })
                  ) : (
                    <div className="flex items-center justify-center rounded-md border p-6">
                      <p className="text-muted-foreground">
                        Select at least one language to see the preview
                      </p>
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
            <FormDescription>
              Define the template code that will be provided to users
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}
