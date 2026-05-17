import { useState, useRef, useCallback } from "react";
import { useLocation } from "wouter";
import { useAnalyzeResume, getListAnalysesQueryKey, getGetResumeStatsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, ArrowRight, Upload, FileText, X, AlertCircle } from "lucide-react";

type UploadState = "idle" | "uploading" | "done" | "error";

export function Home() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [uploadState, setUploadState] = useState<UploadState>("idle");
  const [uploadedFilename, setUploadedFilename] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const analyzeMutation = useAnalyzeResume();

  const extractTextFromFile = useCallback(async (file: File) => {
    setUploadState("uploading");
    setUploadError(null);
    setUploadedFilename(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/resume/extract-text", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        setUploadState("error");
        setUploadError(data.error ?? "Failed to extract text from file.");
        return;
      }

      setResumeText(data.text);
      setUploadedFilename(data.filename);
      setUploadState("done");
    } catch {
      setUploadState("error");
      setUploadError("Upload failed. Please check your connection and try again.");
    }
  }, []);

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) extractTextFromFile(file);
      e.target.value = "";
    },
    [extractTextFromFile]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) extractTextFromFile(file);
    },
    [extractTextFromFile]
  );

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const clearFile = () => {
    setResumeText("");
    setUploadedFilename(null);
    setUploadState("idle");
    setUploadError(null);
  };

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resumeText || !jobDescription) return;

    analyzeMutation.mutate(
      {
        data: {
          resumeText,
          jobDescription,
          jobTitle: jobTitle || undefined,
        },
      },
      {
        onSuccess: (data) => {
          queryClient.invalidateQueries({ queryKey: getListAnalysesQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetResumeStatsQueryKey() });
          setLocation(`/results/${data.id}`);
        },
      }
    );
  };

  const isAnalyzing = analyzeMutation.isPending;

  return (
    <div className="container mx-auto px-4 md:px-6 py-8 md:py-12 max-w-6xl">
      <div className="flex flex-col items-center text-center space-y-4 mb-12">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground">
          Is your resume ready for this role?
        </h1>
        <p className="text-xl text-muted-foreground max-w-[700px]">
          Upload your resume or paste the text, then add the job description. We'll identify missing keywords, highlight your strengths, and suggest improvements.
        </p>
      </div>

      <form onSubmit={handleAnalyze} className="space-y-8">
        <div className="flex justify-center mb-8">
          <div className="w-full max-w-md">
            <Label htmlFor="jobTitle" className="text-base font-semibold mb-2 block text-center">
              Job Title (Optional)
            </Label>
            <Input
              id="jobTitle"
              placeholder="e.g. Senior Frontend Engineer"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              className="text-lg py-6 shadow-sm text-center"
              disabled={isAnalyzing}
              data-testid="input-job-title"
            />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Resume side */}
          <div className="flex flex-col space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-lg font-semibold flex items-center">
                Your Resume <span className="text-destructive ml-1">*</span>
              </Label>
              {uploadState !== "idle" && (
                <button
                  type="button"
                  onClick={clearFile}
                  className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
                  data-testid="button-clear-resume"
                >
                  <X className="h-3.5 w-3.5" />
                  Clear
                </button>
              )}
            </div>

            {/* Upload drop zone — shown when no text yet */}
            {uploadState === "idle" && (
              <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onClick={() => fileInputRef.current?.click()}
                data-testid="dropzone-resume"
                className={`
                  relative flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed cursor-pointer
                  transition-all duration-200 p-8
                  ${isDragging
                    ? "border-primary bg-primary/5 scale-[1.01]"
                    : "border-border hover:border-primary/60 hover:bg-muted/40"
                  }
                `}
                style={{ minHeight: "180px" }}
              >
                <div className="flex flex-col items-center gap-2 text-center">
                  <div className="rounded-full bg-primary/10 p-3">
                    <Upload className="h-6 w-6 text-primary" />
                  </div>
                  <p className="font-semibold text-foreground">Drop your resume here</p>
                  <p className="text-sm text-muted-foreground">PDF, DOCX, or TXT — up to 10 MB</p>
                  <span className="mt-1 text-xs bg-muted text-muted-foreground px-3 py-1 rounded-full">
                    or click to browse
                  </span>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.doc,.txt"
                  onChange={handleFileSelect}
                  className="sr-only"
                  data-testid="input-file-resume"
                />
              </div>
            )}

            {/* Uploading state */}
            {uploadState === "uploading" && (
              <div
                className="flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-primary/30 bg-primary/5 p-8"
                style={{ minHeight: "180px" }}
              >
                <Loader2 className="h-7 w-7 animate-spin text-primary" />
                <p className="font-medium text-foreground">Extracting text from your resume...</p>
              </div>
            )}

            {/* Error state */}
            {uploadState === "error" && (
              <div className="rounded-lg border-2 border-destructive/40 bg-destructive/5 p-5 space-y-3">
                <div className="flex items-center gap-2 text-destructive">
                  <AlertCircle className="h-5 w-5 shrink-0" />
                  <p className="font-medium text-sm">{uploadError}</p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={clearFile}
                  data-testid="button-retry-upload"
                >
                  Try again
                </Button>
              </div>
            )}

            {/* File uploaded successfully — show editable textarea with file badge */}
            {uploadState === "done" && (
              <div className="flex flex-col gap-2 flex-1">
                <div className="flex items-center gap-2 px-1">
                  <FileText className="h-4 w-4 text-primary shrink-0" />
                  <span className="text-sm text-muted-foreground truncate" data-testid="text-uploaded-filename">
                    {uploadedFilename}
                  </span>
                  <span className="ml-auto text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full shrink-0">
                    Text extracted
                  </span>
                </div>
              </div>
            )}

            {/* Textarea: always visible after upload (done/error) — also fallback paste option */}
            <div className="flex flex-col gap-1.5">
              {uploadState === "idle" && (
                <p className="text-xs text-center text-muted-foreground">
                  Prefer to paste?{" "}
                  <button
                    type="button"
                    className="underline underline-offset-2 hover:text-foreground transition-colors"
                    onClick={() => setUploadState("done")}
                    data-testid="button-paste-instead"
                  >
                    Type or paste directly
                  </button>
                </p>
              )}
              {(uploadState === "done" || uploadState === "error") && (
                <Textarea
                  id="resume"
                  placeholder="Resume text will appear here — you can edit it before analyzing..."
                  className="resize-none font-mono text-sm leading-relaxed p-4 shadow-sm"
                  rows={16}
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  required
                  disabled={isAnalyzing}
                  data-testid="textarea-resume"
                />
              )}
            </div>
          </div>

          {/* Job description side */}
          <div className="flex flex-col space-y-3">
            <Label htmlFor="jd" className="text-lg font-semibold flex items-center">
              Job Description <span className="text-destructive ml-1">*</span>
            </Label>
            <Textarea
              id="jd"
              placeholder="Paste the job description here..."
              className="flex-1 resize-none font-mono text-sm leading-relaxed p-4 shadow-sm"
              style={{ minHeight: "420px" }}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              required
              disabled={isAnalyzing}
              data-testid="textarea-job-description"
            />
          </div>
        </div>

        <div className="flex justify-center pt-6">
          <Button
            type="submit"
            size="lg"
            className="w-full md:w-auto md:min-w-[300px] text-lg py-6 h-14 shadow-lg hover:shadow-xl transition-all"
            disabled={isAnalyzing || !resumeText || !jobDescription}
            data-testid="button-analyze"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="mr-3 h-5 w-5 animate-spin" />
                Analyzing your resume...
              </>
            ) : (
              <>
                Analyze Resume Match
                <ArrowRight className="ml-3 h-5 w-5" />
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
