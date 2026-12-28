import { processAiBaristaRequest, type AiBaristaRequestBody } from "./_lib/aiBaristaCore";

interface VercelApiRequest {
  method?: string;
  body?: unknown;
}

interface VercelApiResponse {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => VercelApiResponse;
  json: (data: unknown) => void;
  end: () => void;
}

export default async function handler(req: VercelApiRequest, res: VercelApiResponse) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");

  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    return res.status(204).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Gunakan POST." });
  }

  let parsedBody: AiBaristaRequestBody | undefined;
  if (typeof req.body === "string") {
    try {
      parsedBody = JSON.parse(req.body) as AiBaristaRequestBody;
    } catch {
      return res.status(400).json({ error: "Format request body JSON tidak valid." });
    }
  } else {
    parsedBody = req.body as AiBaristaRequestBody | undefined;
  }

  const result = await processAiBaristaRequest(parsedBody);
  return res.status(result.statusCode).json(result.payload);
}
