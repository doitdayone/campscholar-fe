"use client"

import { useRef, useEffect, useState } from "react"
import { Button } from "@/components/core/common/button"
import { Card } from "@/components/core/common/card"
import { toast } from "sonner"
import { Code, Maximize2, Minimize2, MoreHorizontal, Play, Save, Settings, X } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/core/common/popover"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/core/common/tooltip"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/core/common/dropdown-menu"
import { Separator } from "@/components/core/common/separator"
import { Switch } from "@/components/core/common/switch"
import { Label } from "@/components/core/common/label"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/core/common/alert-dialog"

interface SqlEditorProps {
  problemId: string
  databaseState: string
  isOutDate: boolean
  onSaveState: (value: string) => void
  onCreateSchemaResource: (value: string) => void
}

export default function SqlEditor({
  problemId,
  databaseState,
  isOutDate,
  onSaveState,
  onCreateSchemaResource,
}: SqlEditorProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [isExpanded, setIsExpanded] = useState(false)
  const [isInView, setIsInView] = useState(false)
  const [autoFormat, setAutoFormat] = useState(true)
  const [darkMode, setDarkMode] = useState(true)
  const [showLineNumbers, setShowLineNumbers] = useState(true)
  const [showExportDialog, setShowExportDialog] = useState(false)
  const [exportSqlPayload, setExportSqlPayload] = useState("")

  // Initialize the editor with the current value
  useEffect(() => {
    const iframe = iframeRef.current
    if (iframe) {
      const sendInitialValue = () => {
        iframe.contentWindow?.postMessage(
          {
            sql: databaseState,
            config: {
              darkMode,
              showLineNumbers,
              autoFormat,
            },
          },
          "*", // In production, specify the exact origin
        )
      }

      iframe.addEventListener("load", sendInitialValue)
      return () => iframe.removeEventListener("load", sendInitialValue)
    }
  }, [databaseState, darkMode, showLineNumbers, autoFormat])

  const sendRequestToIframe = (type: "dbml" | "mssql") => {
    iframeRef.current?.contentWindow?.postMessage({ request: type }, "https://sql-editor-omega.vercel.app")
  }

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== "https://sql-editor-omega.vercel.app") return

      const { type, payload } = event.data
      console.log("Received Data:", event.data)

      if (type === "dbml") {
        onSaveState(payload)
      } else if (type === "mssql") {
        if (!payload || payload.trim() === "") {
          toast.error("Exported SQL is empty. Please try again.")
          return
        }

        // Show confirmation dialog instead of downloading
        setShowExportDialog(true)

        // Store the SQL payload to use when confirmed
        setExportSqlPayload(payload)

        // Comment out download logic
        /*
        const blob = new Blob([payload], { type: "text/plain" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "export.sql";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        toast.success("SQL Exported Successfully!");
        */
      } else {
        console.warn("Unknown message type:", type)
      }
    }

    window.addEventListener("message", handleMessage)
    return () => window.removeEventListener("message", handleMessage)
  }, [onSaveState])

  useEffect(() => {
    if (!containerRef.current) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          // When editor is 50% in view, set isInView to true
          if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
            setIsInView(true)
          } else {
            setIsInView(false)
          }
        })
      },
      { threshold: 0.5 },
    )

    observer.observe(containerRef.current)

    return () => {
      if (containerRef.current) {
        observer.unobserve(containerRef.current)
      }
    }
  }, [])

  // Calculate dynamic height based on viewport
  const getEditorHeight = () => {
    if (isExpanded) {
      // When expanded, take up 80% of viewport height
      return "80vh"
    } else if (isInView) {
      // When in view but not expanded, take up 60% of viewport height
      return "60vh"
    } else {
      // Default height
      return "40vh"
    }
  }

  const toggleExpand = () => {
    setIsExpanded(!isExpanded)
  }

  const handleTestQuery = () => {
    toast.info("Testing SQL query...")
  }

  const updateEditorSettings = () => {
    iframeRef.current?.contentWindow?.postMessage(
      {
        config: {
          darkMode,
          showLineNumbers,
          autoFormat,
        },
      },
      "*",
    )
  }

  useEffect(() => {
    updateEditorSettings()
  }, [darkMode, showLineNumbers, autoFormat])

  return (
    <div className="space-y-4" ref={containerRef}>
      {isOutDate && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4 dark:bg-yellow-900/20 dark:border-yellow-600">
          <div className="flex items-start">
            <div className="ml-3">
              <p className="text-sm text-yellow-700 dark:text-yellow-400 font-medium">Schema Out of Sync</p>
              <p className="text-sm text-yellow-600 dark:text-yellow-500 mt-1">
                The database design in the editor differs from what's on the server.Update schema resources to
                synchronize.
              </p>
            </div>
          </div>
        </div>
      )}
      <Card
        className={`border rounded-md overflow-hidden transition-all duration-300 ease-in-out ${
          isExpanded ? "fixed inset-4 z-50 shadow-xl" : ""
        }`}
        style={{
          height: isExpanded ? "calc(100vh - 2rem)" : "auto",
        }}
      >
        {/* Editor Toolbar */}
        <div className="flex items-center justify-between border-b p-2 bg-muted/30">
          <div className="flex items-center gap-2">
            <Code className="h-5 w-5 text-muted-foreground" />
            <span className="font-medium text-sm">SQL Editor</span>
            {isOutDate && (
              <div className="flex items-center">
                <span className="inline-flex items-center rounded-full bg-yellow-100 px-2.5 py-0.5 text-xs font-medium text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300">
                  Out of sync
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1">
            {/* Settings Popover */}
            <Popover>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <PopoverTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <Settings className="h-4 w-4" />
                      </Button>
                    </PopoverTrigger>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Editor Settings</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <PopoverContent className="w-80">
                <div className="grid gap-4">
                  <div className="space-y-2">
                    <h4 className="font-medium leading-none">Editor Settings</h4>
                    <p className="text-sm text-muted-foreground">Customize your SQL editor experience</p>
                  </div>
                  <Separator />
                  <div className="grid gap-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="dark-mode">Dark Mode</Label>
                      <Switch id="dark-mode" checked={darkMode} onCheckedChange={setDarkMode} />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="line-numbers">Show Line Numbers</Label>
                      <Switch id="line-numbers" checked={showLineNumbers} onCheckedChange={setShowLineNumbers} />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="auto-format">Auto Format SQL</Label>
                      <Switch id="auto-format" checked={autoFormat} onCheckedChange={setAutoFormat} />
                    </div>
                  </div>
                </div>
              </PopoverContent>
            </Popover>

            {/* Run Query Button with Tooltip */}
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleTestQuery}>
                    <Play className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Run Query</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            {/* Save Button with Tooltip */}
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => sendRequestToIframe("dbml")}>
                    <Save className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Save Query</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            {/* More Options Dropdown */}
            <DropdownMenu>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>More Options</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Options</DropdownMenuLabel>
                <DropdownMenuItem
                  onClick={() => {
                    // Copy to clipboard logic
                    navigator.clipboard.writeText(databaseState)
                    toast.success("SQL copied to clipboard")
                  }}
                >
                  Copy SQL
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    // Download SQL logic
                    const blob = new Blob([databaseState], { type: "text/plain" })
                    const url = URL.createObjectURL(blob)
                    const a = document.createElement("a")
                    a.href = url
                    a.download = "query.sql"
                    document.body.appendChild(a)
                    a.click()
                    document.body.removeChild(a)
                    URL.revokeObjectURL(url)
                    toast.success("SQL downloaded")
                  }}
                >
                  Download SQL
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => {
                    // Clear editor logic
                    if (confirm("Are you sure you want to clear the editor?")) {
                      toast.info("Editor cleared")
                    }
                  }}
                >
                  Clear Editor
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Expand/Collapse Button */}
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={toggleExpand}>
                    {isExpanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{isExpanded ? "Exit Fullscreen" : "Fullscreen"}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            {/* Close Button (only in expanded mode) */}
            {isExpanded && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setIsExpanded(false)}>
                      <X className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Close</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
          </div>
        </div>

        {/* Editor Content */}
        <div className="relative w-full h-full">
          <iframe
            ref={iframeRef}
            src="https://sql-editor-omega.vercel.app/editor"
            className="w-full border-0"
            frameBorder="0"
            scrolling="no"
            allowFullScreen
            style={{
              backgroundColor: "inherit",
              boxShadow: "none",
              height: isExpanded ? "calc(100% - 110px)" : getEditorHeight(),
              transition: "height 0.3s ease-in-out",
            }}
          />

          {/* Bottom Toolbar */}
          <div className="absolute bottom-0 left-0 right-0 p-3 bg-background border-t flex justify-between items-center">
            <div className="text-xs text-muted-foreground">{databaseState?.split("\n").length} lines | SQL</div>

            <div className="flex items-center gap-2">
              <AlertDialog open={showExportDialog} onOpenChange={setShowExportDialog}>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      {isOutDate ? "Synchronize Database Schema" : "Update Database Schema"}
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      {isOutDate ? (
                        <>
                          Your database schema is out of sync with the server. This update will synchronize your design
                          with the database.
                          <p className="mt-2 font-semibold text-destructive">
                            This action will delete all existing records and resources. Please backup your data before
                            proceeding.
                          </p>
                        </>
                      ) : (
                        <>
                          Are you sure you want to update the database resources on the system? This action will delete
                          all existing records and resources.
                          <p className="mt-2 font-semibold text-destructive">
                            Please backup your data before proceeding.
                          </p>
                        </>
                      )}
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => {
                        onCreateSchemaResource(exportSqlPayload)
                        toast.success("Database schema updated successfully!")
                        setShowExportDialog(false)
                      }}
                    >
                      Confirm Update
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>

              <Button
                size="sm"
                onClick={() => {
                  sendRequestToIframe("dbml")
                  if (isExpanded) setIsExpanded(false)
                }}
                className="h-8"
              >
                <Save className="h-3.5 w-3.5 mr-1" />
                Save Query
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  sendRequestToIframe("mssql")
                  if (isExpanded) setIsExpanded(false)
                }}
                className={`h-8 ${isOutDate ? "bg-yellow-500 hover:bg-yellow-600 text-white" : ""}`}
              >
                <Save className="h-3.5 w-3.5 mr-1" />
                {isOutDate ? "Update Schema" : "Export SQL"}
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}

