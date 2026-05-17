import { useListAnalyses, useGetResumeStats } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { FileText, ArrowRight, BarChart3, TrendingUp, TrendingDown, Target } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function History() {
  const { data: analyses, isLoading: loadingAnalyses } = useListAnalyses();
  const { data: stats, isLoading: loadingStats } = useGetResumeStats();

  return (
    <div className="container mx-auto px-4 md:px-6 py-8 max-w-6xl space-y-10">
      
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Analysis History</h1>
        <p className="text-muted-foreground">Track your progress and revisit past resume analyses.</p>
      </div>

      {loadingStats ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
      ) : stats ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6 flex flex-col items-center justify-center text-center space-y-2">
              <Target className="h-5 w-5 text-muted-foreground" />
              <div className="text-3xl font-bold">{stats.totalAnalyses}</div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Total Scans</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 flex flex-col items-center justify-center text-center space-y-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              <div className="text-3xl font-bold">{stats.averageScore ? Math.round(stats.averageScore) : '--'}</div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Avg Score</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 flex flex-col items-center justify-center text-center space-y-2">
              <TrendingUp className="h-5 w-5 text-chart-1" />
              <div className="text-3xl font-bold">{stats.highScoreCount}</div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Scores 70+</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 flex flex-col items-center justify-center text-center space-y-2">
              <TrendingDown className="h-5 w-5 text-destructive" />
              <div className="text-3xl font-bold">{stats.lowScoreCount}</div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Scores &lt; 50</p>
            </CardContent>
          </Card>
        </div>
      ) : null}

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Recent Scans</h2>
        
        {loadingAnalyses ? (
          <div className="space-y-4">
            {[1,2,3].map(i => <Skeleton key={i} className="h-24 rounded-lg" />)}
          </div>
        ) : analyses && analyses.length > 0 ? (
          <div className="space-y-4">
            {analyses.map(analysis => (
              <Link key={analysis.id} href={`/results/${analysis.id}`}>
                <Card className="hover:border-primary/50 transition-colors cursor-pointer group shadow-sm">
                  <CardContent className="p-5 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className={`w-14 h-14 rounded-full flex items-center justify-center shrink-0 border-4 
                        ${analysis.matchScore >= 80 ? 'border-chart-1/20 text-chart-1' : 
                          analysis.matchScore >= 60 ? 'border-chart-2/20 text-chart-2' : 
                          'border-destructive/20 text-destructive'}`}>
                        <span className="font-bold text-lg">{analysis.matchScore}</span>
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg line-clamp-1">
                          {analysis.jobTitle || 'Untitled Role'}
                        </h3>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                          <FileText className="h-4 w-4" />
                          <span>{format(new Date(analysis.createdAt), 'MMM d, yyyy h:mm a')}</span>
                          {analysis.missingKeywords.length > 0 && (
                            <>
                              <span className="opacity-50">•</span>
                              <span>{analysis.missingKeywords.length} missing keywords</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="text-muted-foreground group-hover:text-primary transition-colors shrink-0">
                      <ArrowRight className="h-5 w-5" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <Card className="bg-muted/30 border-dashed">
            <CardContent className="flex flex-col items-center justify-center p-12 text-center space-y-4">
              <div className="bg-background p-4 rounded-full shadow-sm">
                <FileText className="h-8 w-8 text-muted-foreground" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">No history yet</h3>
                <p className="text-muted-foreground max-w-sm mt-1">You haven't scanned any resumes yet. Start by analyzing your first resume against a job description.</p>
              </div>
              <Button asChild className="mt-2">
                <Link href="/">Analyze a Resume</Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

    </div>
  );
}
