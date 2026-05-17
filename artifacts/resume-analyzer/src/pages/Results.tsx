import { useGetAnalysis, getGetAnalysisQueryKey } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle2, AlertTriangle, Lightbulb, TrendingUp, ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Results() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);

  const { data: analysis, isLoading, error } = useGetAnalysis(id, {
    query: {
      enabled: !isNaN(id),
      queryKey: getGetAnalysisQueryKey(id),
    },
  });

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 md:px-6 py-8 max-w-5xl space-y-8 animate-pulse">
        <Skeleton className="h-10 w-[200px]" />
        <div className="grid md:grid-cols-[1fr_300px] gap-8">
          <div className="space-y-8">
            <Skeleton className="h-[200px] w-full" />
            <Skeleton className="h-[300px] w-full" />
            <Skeleton className="h-[300px] w-full" />
          </div>
          <div className="space-y-8">
            <Skeleton className="h-[250px] w-full" />
            <Skeleton className="h-[250px] w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !analysis) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-destructive">Failed to load analysis</h2>
        <p className="text-muted-foreground mt-2">The requested analysis could not be found.</p>
        <Button asChild className="mt-8">
          <Link href="/">Back to Home</Link>
        </Button>
      </div>
    );
  }

  const scoreColor = analysis.matchScore >= 80 ? "text-chart-1" : analysis.matchScore >= 60 ? "text-chart-2" : "text-destructive";
  const scoreRingColor = analysis.matchScore >= 80 ? "stroke-chart-1" : analysis.matchScore >= 60 ? "stroke-chart-2" : "stroke-destructive";

  return (
    <div className="container mx-auto px-4 md:px-6 py-8 max-w-6xl space-y-8 pb-20">
      <div className="flex items-center space-x-4 mb-2">
        <Button variant="ghost" size="icon" asChild className="rounded-full">
          <Link href="/history">
            <ChevronLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Analysis Results</h1>
          {analysis.jobTitle && <p className="text-muted-foreground">Target Role: {analysis.jobTitle}</p>}
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_350px] gap-8">
        
        <div className="space-y-8">
          <Card className="shadow-md border-primary/10">
            <CardHeader className="bg-muted/30 pb-4">
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-primary" />
                Executive Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <p className="text-lg leading-relaxed text-foreground/90">{analysis.summary}</p>
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                Rewrite Suggestions
              </CardTitle>
              <CardDescription>Actionable improvements for specific sections of your resume.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {analysis.suggestions.map((sug, i) => (
                <div key={i} className="bg-muted/40 p-5 rounded-lg border">
                  <div className="flex items-center justify-between mb-3">
                    <Badge variant="outline" className="bg-background font-semibold">{sug.section}</Badge>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm font-semibold text-destructive mb-1">Current Issue:</p>
                      <p className="text-sm text-foreground/80">{sug.issue}</p>
                    </div>
                    <Separator />
                    <div>
                      <p className="text-sm font-semibold text-chart-1 mb-1">Suggested Rewrite:</p>
                      <p className="text-sm text-foreground/90 italic border-l-2 border-chart-1 pl-3 py-1">{sug.suggestion}</p>
                    </div>
                  </div>
                </div>
              ))}
              {analysis.suggestions.length === 0 && (
                <p className="text-muted-foreground text-center py-4">No specific rewrites suggested.</p>
              )}
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-2 gap-6">
             <Card className="shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Strengths</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {analysis.strengths.map((s, i) => (
                    <li key={i} className="flex gap-2 text-sm">
                      <CheckCircle2 className="h-4 w-4 text-chart-1 shrink-0 mt-0.5" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card className="shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Areas to Improve</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {analysis.weaknesses.map((w, i) => (
                    <li key={i} className="flex gap-2 text-sm">
                      <AlertTriangle className="h-4 w-4 text-chart-2 shrink-0 mt-0.5" />
                      <span>{w}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="space-y-8">
          <Card className="shadow-lg overflow-hidden border-primary/20">
            <div className="bg-gradient-to-b from-primary/5 to-transparent pt-8 pb-6 px-6 flex flex-col items-center">
              <h3 className="text-sm font-bold tracking-wider text-muted-foreground uppercase mb-6">Match Score</h3>
              <div className="relative w-48 h-48 flex items-center justify-center">
                <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle
                    className="stroke-muted"
                    strokeWidth="8"
                    fill="transparent"
                    r="40"
                    cx="50"
                    cy="50"
                  />
                  <circle
                    className={`transition-all duration-1000 ease-out ${scoreRingColor}`}
                    strokeWidth="8"
                    strokeLinecap="round"
                    fill="transparent"
                    r="40"
                    cx="50"
                    cy="50"
                    strokeDasharray={`${2 * Math.PI * 40}`}
                    strokeDashoffset={`${2 * Math.PI * 40 * (1 - analysis.matchScore / 100)}`}
                  />
                </svg>
                <div className="text-center">
                  <span className={`text-6xl font-extrabold tracking-tighter ${scoreColor}`}>
                    {analysis.matchScore}
                  </span>
                  <span className="text-xl text-muted-foreground block mt-[-4px]">/ 100</span>
                </div>
              </div>
            </div>
          </Card>

          <Card className="shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <AlertTriangle className="h-4 w-4 text-chart-2" />
                Missing Keywords
              </CardTitle>
              <CardDescription>Critical terms found in the job description but missing from your resume.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {analysis.missingKeywords.map((kw, i) => (
                  <Badge key={i} variant="secondary" className="bg-amber-100 text-amber-900 hover:bg-amber-200 dark:bg-amber-900/30 dark:text-amber-300">
                    {kw}
                  </Badge>
                ))}
                {analysis.missingKeywords.length === 0 && (
                  <p className="text-sm text-muted-foreground w-full text-center py-2">No critical missing keywords.</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <CheckCircle2 className="h-4 w-4 text-chart-1" />
                Matched Keywords
              </CardTitle>
              <CardDescription>Keywords successfully matched between your resume and the job.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {analysis.matchedKeywords.map((kw, i) => (
                  <Badge key={i} variant="secondary" className="bg-emerald-100 text-emerald-900 hover:bg-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300">
                    {kw}
                  </Badge>
                ))}
                {analysis.matchedKeywords.length === 0 && (
                  <p className="text-sm text-muted-foreground w-full text-center py-2">No keywords matched.</p>
                )}
              </div>
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
}
