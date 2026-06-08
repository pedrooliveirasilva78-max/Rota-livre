import { Router, Request, Response } from "express";
import { GoogleGenAI, Type } from "@google/genai";
import { analyzeReportSchema } from "../validation";

export const premiumRouter = Router();

// Helper function to lazily initialize GoogleGenAI safely
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

premiumRouter.post("/analyze-report", async (req: Request, res: Response): Promise<void> => {
  const parseResult = analyzeReportSchema.safeParse(req.body);
  if (!parseResult.success) {
    res.status(400).json({
      success: false,
      message: "Dados de relato inválidos.",
      errors: parseResult.error.issues.map(iss => iss.message)
    });
    return;
  }

  const { text: userText, position: location } = parseResult.data;

  console.log(`[REPORT ANALYZER] Analyzing citizen report: "${userText}"`);

  const ai = getGeminiClient();

  // Heuristics backing up the Gemini analysis
  const normalize = (t: string) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const normalized = normalize(userText);

  let category: "buraco" | "blitz" | "rua_estreita" | "acidente" | "outros" = "outros";
  let title = "Alerta na Via";
  let isTruckComplaint = false;
  let description = userText;

  if (normalized.includes("blitz") || normalized.includes("policia") || normalized.includes("policial") || normalized.includes("guardas") || normalized.includes("batalhao") || normalized.includes("radar") || normalized.includes("cop")) {
    category = "blitz";
    title = "Fiscalização / Blitz Ativa";
    description = `Alerta de policiamento ou viatura reportado por motorista local: "${userText}"`;
  } else if (normalized.includes("buraco") || normalized.includes("cratera") || normalized.includes("asfalto") || normalized.includes("pista ruim") || normalized.includes("bueiro") || normalized.includes("defeito") || normalized.includes("panelas")) {
    category = "buraco";
    title = "Buraco / Risco de Suspensão";
    description = `Anomalia de pavimentação severa reportada na rodovia: "${userText}". Recomendado trafegar em velocidade reduzida nesta faixa.`;
  } else if (
    normalized.includes("estreita") || 
    normalized.includes("caminhao") || 
    normalized.includes("caminhoneiro") || 
    normalized.includes("fiaçao") || 
    normalized.includes("fio baixo") || 
    normalized.includes("altura") || 
    normalized.includes("viaduto") || 
    normalized.includes("nao passa") ||
    normalized.includes("nao coube") ||
    normalized.includes("curva fechada") ||
    normalized.includes("galhos")
  ) {
    category = "rua_estreita";
    title = "Restrição de Carga / Rua Estreita";
    isTruckComplaint = true;
    description = `Queixa de tráfego de caminhoneiro: "${userText}". Via com obstrução física ou geometria inadequada para caminhões pesados.`;
  } else if (normalized.includes("acidente") || normalized.includes("bale") || normalized.includes("colisao") || normalized.includes("batida") || normalized.includes("veiculo quebrado")) {
    category = "acidente";
    title = "Acidente / Obstrução de Faixa";
    description = `Trânsito afetado por ocorrência de colisão ou pane mecânica adiantado: "${userText}"`;
  } else {
    description = `Alerta comunitário reportado por condutor: "${userText}"`;
  }

  if (!ai) {
    console.log("[REPORT ANALYZER] No API Key found, utilizing local heuristic intelligence.");
    res.json({
      success: true,
      category,
      title,
      description,
      isTruckComplaint,
      lat: location.lat,
      lng: location.lng
    });
    return;
  }

  try {
    const prompt = `
Você é o analisador de trânsito em tempo real do "Modern GPS IA".
Sua tarefa é analisar o seguinte relato comunitário de trânsito em português brasileiro: "${userText}".

CLASSIFIQUE e extraia as informações estruturadas em JSON.

CATEGORIAS POSSÍVEIS:
1. "buraco" (se falar sobre buracos na estrada, asfalto danificado, crateras, rebaixamento)
2. "blitz" (se falar sobre polícia, blitz policial, radar móvel, guardas, viatura)
3. "rua_estreita" (se for reclamação de caminhoneiro ou motorista sobre rua muito estreita, fiação elétrica baixa, viaduto baixo, curva que o caminhão não consegue fazer, erro do mapa em mandar caminhão em áreas proibidas/apertadas)
4. "acidente" (se falar sobre batidas de carro, colisões ou pedestres atingidos)
5. "outros" (quaisquer outros alertas como óleo na pista, neblina, animais, etc)

EXEMPLO DE RESPOSTA ESPERADA (JSON):
{
  "category": "rua_estreita",
  "title": "Restrição de Carga / Rua Estreita",
  "description": "Explicação curta indicando que um caminhoneiro relatou fiação baixa no local onde o GPS deu rota",
  "isTruckComplaint": true
}
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING, description: "Uma das categorias: 'buraco', 'blitz', 'rua_estreita', 'acidente', 'outros'" },
            title: { type: Type.STRING, description: "Título descritivo amigável em português de 3 a 5 palavras." },
            description: { type: Type.STRING, description: "Descrição refinada contextualizada analisando as implicações da ocorrência." },
            isTruckComplaint: { type: Type.BOOLEAN, description: "Garante true se envolver caminhão, carga restrita ou gabarito de viaduto." }
          },
          required: ["category", "title", "description", "isTruckComplaint"]
        }
      }
    });

    const parsed = JSON.parse(response.text?.trim() || "{}");
    res.json({
      success: true,
      category: parsed.category || category,
      title: parsed.title || title,
      description: parsed.description || description,
      isTruckComplaint: parsed.isTruckComplaint !== undefined ? parsed.isTruckComplaint : isTruckComplaint,
      lat: location.lat,
      lng: location.lng
    });

  } catch (error: any) {
    console.error("[REPORT ANALYZER] LLM parsing failed, falling back to local heuristic:", error.message);
    res.json({
      success: true,
      category,
      title,
      description,
      isTruckComplaint,
      lat: location.lat,
      lng: location.lng
    });
  }
});
