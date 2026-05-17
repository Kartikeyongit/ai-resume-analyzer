import { Router, type IRouter } from "express";
import { eq, sql, gte, lt, avg } from "drizzle-orm";
import { db, resumeAnalysesTable } from "@workspace/db";
import {
  AnalyzeResumeBody,
  ListAnalysesQueryParams,
  GetAnalysisParams,
} from "@workspace/api-zod";
import { openai } from "@workspace/integrations-openai-ai-server";
import { logger } from "../../lib/logger";

const router: IRouter = Router();

router.post("/resume/analyze", async (req, res): Promise<void> => {
  const parsed = AnalyzeResumeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { resumeText, jobDescription, jobTitle } = parsed.data;

  try {
    const systemPrompt = `You are an expert resume analyst and career coach. Analyze the given resume against the job description and provide a structured JSON analysis. Be specific, actionable, and honest. Your response must be valid JSON only — no markdown, no code blocks, just raw JSON.`;

    const userPrompt = `Analyze this resume against the job description${jobTitle ? ` for the position: ${jobTitle}` : ""}.

RESUME:
${resumeText}

JOB DESCRIPTION:
${jobDescription}

Return ONLY a JSON object with exactly these fields:
{
  "matchScore": <integer 0-100 representing how well the resume matches the job>,
  "matchedKeywords": <array of strings — important keywords/skills present in both resume and job description>,
  "missingKeywords": <array of strings — important keywords/skills in the job description but absent from the resume>,
  "strengths": <array of 3-5 strings — specific resume strengths relative to this job>,
  "weaknesses": <array of 3-5 strings — specific gaps or areas to improve for this role>,
  "suggestions": <array of objects each with: { "section": <resume section name>, "issue": <what the problem is>, "suggestion": <specific rewrite suggestion> }>,
  "summary": <2-3 sentence overall assessment>
}`;

    const response = await openai.chat.completions.create({
      model: "gpt-5.1",
      max_completion_tokens: 4096,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    });

    const content = response.choices[0]?.message?.content ?? "{}";

    let analysisData: {
      matchScore: number;
      matchedKeywords: string[];
      missingKeywords: string[];
      strengths: string[];
      weaknesses: string[];
      suggestions: { section: string; issue: string; suggestion: string }[];
      summary: string;
    };

    try {
      analysisData = JSON.parse(content);
    } catch {
      req.log.error({ content }, "Failed to parse LLM response as JSON");
      res.status(500).json({ error: "Failed to parse analysis response" });
      return;
    }

    const [analysis] = await db
      .insert(resumeAnalysesTable)
      .values({
        resumeText,
        jobDescription,
        jobTitle: jobTitle ?? null,
        matchScore: Math.max(0, Math.min(100, Math.round(analysisData.matchScore ?? 0))),
        matchedKeywords: analysisData.matchedKeywords ?? [],
        missingKeywords: analysisData.missingKeywords ?? [],
        strengths: analysisData.strengths ?? [],
        weaknesses: analysisData.weaknesses ?? [],
        suggestions: analysisData.suggestions ?? [],
        summary: analysisData.summary ?? "",
      })
      .returning();

    res.status(201).json(analysis);
  } catch (err) {
    req.log.error({ err }, "Resume analysis failed");
    res.status(500).json({ error: "Analysis failed. Please try again." });
  }
});

router.get("/resume/analyses", async (req, res): Promise<void> => {
  const params = ListAnalysesQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const { limit = 20, offset = 0 } = params.data;

  const analyses = await db
    .select()
    .from(resumeAnalysesTable)
    .orderBy(sql`${resumeAnalysesTable.createdAt} DESC`)
    .limit(limit)
    .offset(offset);

  res.json(analyses);
});

router.get("/resume/analyses/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetAnalysisParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [analysis] = await db
    .select()
    .from(resumeAnalysesTable)
    .where(eq(resumeAnalysesTable.id, params.data.id));

  if (!analysis) {
    res.status(404).json({ error: "Analysis not found" });
    return;
  }

  res.json(analysis);
});

router.get("/resume/stats", async (_req, res): Promise<void> => {
  const [totalResult] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(resumeAnalysesTable);

  const [avgResult] = await db
    .select({ avg: avg(resumeAnalysesTable.matchScore) })
    .from(resumeAnalysesTable);

  const [highResult] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(resumeAnalysesTable)
    .where(gte(resumeAnalysesTable.matchScore, 70));

  const [lowResult] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(resumeAnalysesTable)
    .where(lt(resumeAnalysesTable.matchScore, 50));

  const avgScore = avgResult?.avg ? Math.round(Number(avgResult.avg)) : null;

  res.json({
    totalAnalyses: totalResult?.count ?? 0,
    averageScore: avgScore,
    highScoreCount: highResult?.count ?? 0,
    lowScoreCount: lowResult?.count ?? 0,
  });
});

export default router;
