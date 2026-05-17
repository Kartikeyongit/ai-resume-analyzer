import { useState } from "react";
import { useLocation } from "wouter";
import { useAnalyzeResume, getListAnalysesQueryKey, getGetResumeStatsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, ArrowRight } from "lucide-react";

export function Home() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [jobTitle, setJobTitle] = useState("");

  const analyzeMutation = useAnalyzeResume();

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

  return (
    <div className="container mx-auto px-4 md:px-6 py-8 md:py-12 max-w-6xl">
      <div className="flex flex-col items-center text-center space-y-4 mb-12">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground">
          Is your resume ready for this role?
        </h1>
        <p className="text-xl text-muted-foreground max-w-[700px]">
          Paste your resume and the job description. We'll identify missing keywords, highlight your strengths, and suggest improvements.
        </p>
      </div>

      <form onSubmit={handleAnalyze} className="space-y-8">
        <div className="flex justify-center mb-8">
          <div className="w-full max-w-md">
            <Label htmlFor="jobTitle" className="text-base font-semibold mb-2 block text-center">Job Title (Optional)</Label>
            <Input
              id="jobTitle"
              placeholder="e.g. Senior Frontend Engineer"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              className="text-lg py-6 shadow-sm text-center"
              disabled={analyzeMutation.isPending}
            />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8 h-[500px]">
          <div className="flex flex-col space-y-3">
            <Label htmlFor="resume" className="text-lg font-semibold flex items-center">
              Your Resume <span className="text-destructive ml-1">*</span>
            </Label>
            <Textarea
              id="resume"
              placeholder="Paste the full text of your resume here..."
              className="flex-1 resize-none font-mono text-sm leading-relaxed p-4 shadow-sm"
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              required
              disabled={analyzeMutation.isPending}
            />
          </div>

          <div className="flex flex-col space-y-3">
            <Label htmlFor="jd" className="text-lg font-semibold flex items-center">
              Job Description <span className="text-destructive ml-1">*</span>
            </Label>
            <Textarea
              id="jd"
              placeholder="Paste the job description here..."
              className="flex-1 resize-none font-mono text-sm leading-relaxed p-4 shadow-sm"
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              required
              disabled={analyzeMutation.isPending}
            />
          </div>
        </div>

        <div className="flex justify-center pt-6">
          <Button
            type="submit"
            size="lg"
            className="w-full md:w-auto md:min-w-[300px] text-lg py-6 h-14 shadow-lg hover:shadow-xl transition-all"
            disabled={analyzeMutation.isPending || !resumeText || !jobDescription}
          >
            {analyzeMutation.isPending ? (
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
