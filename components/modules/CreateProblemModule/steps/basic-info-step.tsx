"use client";

import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/core/common/form";
import { Input } from "@/components/core/common/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/core/common/select";
import { Switch } from "@/components/core/common/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/core/common/tabs";
import { Globe, Lock } from "lucide-react";
import { useEffect } from "react";
import type { UseFormReturn } from "react-hook-form";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/core/common/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/core/common/tooltip";
import {
  ProblemType,
  supportCodeLanguage,
} from "@/types/code-language-supporting";
import CategorySelectionPopup from "../category-form";
interface BasicInfoStepProps {
  form: UseFormReturn<any>;
  selectedCategories: string[];
  setSelectedCategories: React.Dispatch<React.SetStateAction<string[]>>;
  validateCategory: boolean;
}

export default function BasicInfoStep({
  form,
  selectedCategories,
  setSelectedCategories,
  validateCategory,
}: BasicInfoStepProps) {
  const type = form.watch("type");
  // Set all languages as supported by default
  useEffect(() => {
    if (type === "PROGRAMMING_LANGUAGE") {
      const allLanguageIds = supportCodeLanguage.map((lang) => lang.id);
      form.setValue("supportedLanguages", allLanguageIds, {
        shouldValidate: true,
      });
    }
  }, [type, form]);

  return (
    <div className="space-y-6">
      <Card className="border shadow-sm">
        <CardHeader className="bg-background pb-3">
          <CardTitle className="text-lg">Basic Information</CardTitle>
          <CardDescription>
            Enter the basic details of your problem
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title</FormLabel>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <FormControl>
                            <Input placeholder="e.g. Two Sum" {...field} />
                          </FormControl>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>A clear, concise title for your problem</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                    <FormDescription>
                      A clear, concise title for your problem
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div>
              <FormField
                control={form.control}
                name="difficulty"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Difficulty</FormLabel>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select difficulty" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="Easy">Easy</SelectItem>
                              <SelectItem value="Medium">Medium</SelectItem>
                              <SelectItem value="Hard">Hard</SelectItem>
                            </SelectContent>
                          </Select>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Choose the difficulty level of your problem</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                    <FormDescription>
                      The difficulty level of your problem
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          <div className="mt-6">
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Categories</FormLabel>
                  <FormControl>
                    <CategorySelectionPopup
                      selectedCategories={selectedCategories}
                      setSelectedCategories={setSelectedCategories}
                    />
                  </FormControl>{" "}
                  {!validateCategory && (
                    <p className="mt-1 text-sm text-red-500">
                      At least 1 category is required
                    </p>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="mt-6">
            <FormField
              control={form.control}
              name="isPublic"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel className="flex items-center text-base">
                      {field.value ? (
                        <Globe className="mr-2 h-4 w-4 text-green-500" />
                      ) : (
                        <Lock className="mr-2 h-4 w-4 text-amber-500" />
                      )}
                      {field.value ? "Public Problem" : "Private Problem"}
                    </FormLabel>
                    <FormDescription>
                      {field.value
                        ? "This problem will be visible to all users"
                        : "This problem will only be visible to administrators"}
                    </FormDescription>
                  </div>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <FormControl>
                          <Switch
                            className="bg-osu dark:bg-osu"
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Toggle to make the problem public or private</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </FormItem>
              )}
            />
          </div>

          <div className="mt-6">
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Problem Type</FormLabel>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <FormControl>
                          <Tabs
                            defaultValue={field.value}
                            value={field.value}
                            onValueChange={(value) =>
                              field.onChange(value as ProblemType)
                            }
                            className="w-full"
                          >
                            <TabsList className="grid w-full grid-cols-2">
                              <TabsTrigger value="PROGRAMMING_LANGUAGE">
                                Programming
                              </TabsTrigger>
                              <TabsTrigger value="SQL">SQL</TabsTrigger>
                            </TabsList>
                          </Tabs>
                        </FormControl>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Select the type of problem you want to create</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                  <FormDescription>
                    Select the type of problem you want to create
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
