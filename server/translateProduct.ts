import {GoogleGenAI} from '@google/genai';

export interface ProductTranslationInput {
  name?: string;
  shortDescription?: string;
  fullDescription?: string;
  ingredients?: string;
  highlights?: string[];
  packagingSpecs?: string;
  storageInfo?: string;
  origin?: string;
  priceUnit?: string;
}

export interface ProductTranslationOutput {
  name?: string;
  shortDescription?: string;
  fullDescription?: string;
  ingredients?: string;
  highlights?: string[];
  packagingSpecs?: string;
  storageInfo?: string;
  origin?: string;
  priceUnit?: string;
}

export interface TranslateProductResult {
  status: number;
  body:
    | {
        ok: true;
        translations: ProductTranslationOutput;
      }
    | {
        ok: false;
        code: string;
        error: string;
      };
}

const STRING_FIELD_LIMITS: Array<{
  key: Exclude<keyof ProductTranslationInput, 'highlights'>;
  maxLen: number;
}> = [
  {key: 'name', maxLen: 200},
  {key: 'shortDescription', maxLen: 800},
  {key: 'fullDescription', maxLen: 3000},
  {key: 'ingredients', maxLen: 600},
  {key: 'packagingSpecs', maxLen: 500},
  {key: 'storageInfo', maxLen: 500},
  {key: 'origin', maxLen: 240},
  {key: 'priceUnit', maxLen: 120},
];

let cachedAi: GoogleGenAI | null = null;
let cachedKey = '';

function getGeminiClient(apiKey: string): GoogleGenAI {
  if (cachedAi && cachedKey === apiKey) {
    return cachedAi;
  }
  cachedKey = apiKey;
  cachedAi = new GoogleGenAI({
    apiKey,
    httpOptions: {headers: {'User-Agent': 'aistudio-build'}},
  });
  return cachedAi;
}

function sanitizeInput(raw: unknown): ProductTranslationInput {
  const src = (raw && typeof raw === 'object' ? raw : {}) as Record<
    string,
    unknown
  >;
  const cleaned: ProductTranslationInput = {};

  for (const {key, maxLen} of STRING_FIELD_LIMITS) {
    const val = src[key];
    if (typeof val === 'string') {
      const trimmed = val.trim().slice(0, maxLen);
      if (trimmed) {
        cleaned[key] = trimmed;
      }
    }
  }

  if (Array.isArray(src.highlights)) {
    const list = src.highlights
      .filter((item): item is string => typeof item === 'string')
      .map((item) => item.trim().slice(0, 260))
      .filter(Boolean)
      .slice(0, 12);
    if (list.length > 0) {
      cleaned.highlights = list;
    }
  }

  return cleaned;
}

function buildResponseSchema(input: ProductTranslationInput) {
  const properties: Record<string, Record<string, unknown>> = {};
  const required: string[] = [];

  for (const {key} of STRING_FIELD_LIMITS) {
    if (input[key]) {
      properties[key] = {
        type: 'string',
        description: `Accurate English translation of the Vietnamese "${key}" field.`,
      };
      required.push(key);
    }
  }

  if (input.highlights && input.highlights.length > 0) {
    properties.highlights = {
      type: 'array',
      items: {type: 'string'},
      description:
        'Accurate English translations of each Vietnamese bullet highlight, preserving array length and order.',
    };
    required.push('highlights');
  }

  return {
    type: 'object',
    properties,
    required,
  };
}

function sanitizeOutput(
  parsed: unknown,
  input: ProductTranslationInput,
): ProductTranslationOutput {
  const src = (parsed && typeof parsed === 'object' ? parsed : {}) as Record<
    string,
    unknown
  >;
  const out: ProductTranslationOutput = {};

  for (const {key, maxLen} of STRING_FIELD_LIMITS) {
    if (input[key] && typeof src[key] === 'string') {
      const val = (src[key] as string).trim().slice(0, maxLen);
      if (val) out[key] = val;
    }
  }

  if (input.highlights && input.highlights.length > 0 && Array.isArray(src.highlights)) {
    const list = src.highlights
      .filter((item): item is string => typeof item === 'string')
      .map((item) => item.trim().slice(0, 260))
      .filter(Boolean)
      .slice(0, 12);
    if (list.length > 0) out.highlights = list;
  }

  return out;
}

export async function translateProductViToEn(
  rawFields: unknown,
): Promise<TranslateProductResult> {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    return {
      status: 503,
      body: {
        ok: false,
        code: 'MISSING_API_KEY',
        error:
          'Chưa cấu hình GEMINI_API_KEY trên máy chủ để tự động dịch sang tiếng Anh.',
      },
    };
  }

  const input = sanitizeInput(rawFields);
  const keys = Object.keys(input);
  if (keys.length === 0) {
    return {
      status: 400,
      body: {
        ok: false,
        code: 'EMPTY_FIELDS',
        error: 'Không có nội dung tiếng Việt để dịch.',
      },
    };
  }

  const ai = getGeminiClient(apiKey);
  const schema = buildResponseSchema(input);

  const systemInstruction = [
    'You are a professional B2B food-export translator for Le Trung Thien Ltd., Co. (Vietnam), a manufacturer of soft-dried fruits, no-sugar-added dried fruits, freeze-dried/crispy fruits, chocolate-dipped fruits, and fruit bars.',
    'Translate every provided Vietnamese product field into natural, accurate, export-grade commercial English.',
    'Rules:',
    '- Preserve numbers, weights, units (g, kg, °C, months), brand names, and food-safety certification acronyms (BRC, IFS, ISO 22000, HACCP, FDA, Kosher, Halal, OEM/ODM).',
    '- Use standard dried-fruit terminology: "sấy dẻo" -> "soft-dried", "sấy thăng hoa" -> "freeze-dried", "không đường" -> "no-sugar-added", "ít đường" -> "low-sugar", "muối ớt" -> "chili-salt", "túi zip" -> "zipper pouch", "thùng" -> "carton".',
    '- Do not add extra marketing claims, prices, or commentary not present in the source.',
    '- Return strictly JSON matching the provided schema.',
  ].join('\n');

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: systemInstruction,
      input: JSON.stringify(input),
      generation_config: {thinking_level: 'low'},
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema,
      },
    });

    const jsonText = interaction.output_text?.trim();
    if (!jsonText) {
      return {
        status: 502,
        body: {
          ok: false,
          code: 'EMPTY_TRANSLATION',
          error: 'Dịch vụ dịch thuật không trả về nội dung.',
        },
      };
    }

    const parsed = JSON.parse(jsonText) as unknown;
    const translations = sanitizeOutput(parsed, input);
    if (Object.keys(translations).length === 0) {
      return {
        status: 502,
        body: {
          ok: false,
          code: 'INVALID_TRANSLATION',
          error: 'Kết quả dịch thuật không đúng định dạng mong đợi.',
        },
      };
    }

    return {
      status: 200,
      body: {
        ok: true,
        translations,
      },
    };
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : '';
    const isAuthError = /API_KEY_INVALID|PERMISSION_DENIED|403|401/i.test(rawMsg);
    const isQuotaError = /RESOURCE_EXHAUSTED|429/i.test(rawMsg);
    if (isQuotaError) {
      return {
        status: 429,
        body: {
          ok: false,
          code: 'QUOTA_EXCEEDED',
          error:
            'Đã vượt hạn mức dịch tự động tạm thời. Vui lòng thử lại sau ít phút.',
        },
      };
    }
    if (isAuthError) {
      return {
        status: 502,
        body: {
          ok: false,
          code: 'API_KEY_ERROR',
          error:
            'Khóa dịch thuật GEMINI_API_KEY trên máy chủ chưa hợp lệ hoặc chưa đủ quyền.',
        },
      };
    }
    return {
      status: 502,
      body: {
        ok: false,
        code: 'TRANSLATION_FAILED',
        error: 'Không thể tự động dịch sản phẩm sang tiếng Anh lúc này.',
      },
    };
  }
}
