"use client"

import type { UseFormReturn } from "react-hook-form"
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/core/common/form"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/core/common/select"
import { Textarea } from "@/components/core/common/textarea"
import { Database } from "lucide-react"

interface SqlDetailsStepProps {
  form: UseFormReturn<any>
}

export default function SqlDetailsStep({ form }: SqlDetailsStepProps) {
  return (
    <div className="space-y-6">
      <FormField
        control={form.control}
        name="databaseType"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Database Type</FormLabel>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger className="pl-10">
                  <div className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground">
                    <Database className="h-4 w-4" />
                  </div>
                  <SelectValue placeholder="Select database type" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="MSSQL">PostgreSQL</SelectItem>
              </SelectContent>
            </Select>
            <FormDescription>The database type for this problem</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="initialData"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Initial Database Schema</FormLabel>
            <FormControl>
              <div className="space-y-4">
                <div className="bg-muted p-4 rounded-md">
                  <h4 className="text-sm font-medium mb-2">Schema Example</h4>
                  <p className="text-xs text-muted-foreground mb-2">Define tables and initial data for the problem:</p>
                  <pre className="text-xs bg-background p-2 rounded border overflow-x-auto">
                    {`CREATE TABLE Employees (
  id INT PRIMARY KEY,
  name VARCHAR(100),
  department VARCHAR(50),
  salary DECIMAL(10, 2)
);

INSERT INTO Employees VALUES (1, 'John Doe', 'Engineering', 85000);
INSERT INTO Employees VALUES (2, 'Jane Smith', 'Marketing', 75000);`}
                  </pre>
                </div>
                <Textarea
                  {...field}
                  placeholder="Enter initial database schema and data..."
                  className="min-h-[200px] font-mono text-sm"
                />
              </div>
            </FormControl>
            <FormDescription>Define the initial database schema and data for this problem</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  )
}

