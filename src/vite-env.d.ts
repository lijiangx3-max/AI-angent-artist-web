/// <reference types="vite/client" />

interface ImportMetaEnv {
    // Google AI (Gemini)
    readonly VITE_GOOGLE_AI_API_KEY: string;

    // OpenAI
    readonly VITE_OPENAI_API_KEY: string;

    // DeepSeek
    readonly VITE_DEEPSEEK_API_KEY: string;
    readonly VITE_DEEPSEEK_BASE_URL: string;

    // Nano Banana Pro
    readonly VITE_NANO_BANANA_API_KEY: string;
    readonly VITE_NANO_BANANA_PRO_ENDPOINT: string;
    readonly VITE_NANO_BANANA_ENDPOINT: string;

    // AI 配置
    readonly VITE_DEFAULT_CHAT_MODEL: string;
    readonly VITE_MAX_TOKENS: string;
    readonly VITE_TEMPERATURE: string;

    // Supabase
    readonly VITE_SUPABASE_URL: string;
    readonly VITE_SUPABASE_ANON_KEY: string;

    // SAM
    readonly VITE_SAM_API_ENDPOINT: string;
    readonly VITE_SAM_API_KEY: string;
}

interface ImportMeta {
    readonly env: ImportMetaEnv;
}
