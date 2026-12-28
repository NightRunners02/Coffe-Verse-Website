interface VercelApiRequest {
  method?: string;
}

interface VercelApiResponse {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => VercelApiResponse;
  json: (data: unknown) => void;
}

export default function handler(_req: VercelApiRequest, res: VercelApiResponse) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  return res.status(200).json({
    status: "ok",
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    timestamp: new Date().toISOString(),
  });
}
