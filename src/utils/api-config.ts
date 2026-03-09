/**
 * API 配置管理
 */

export interface APIConfig {
    googleAIKey: string;
    temperature: number;
    maxTokens: number;
}

const STORAGE_KEY = 'ai-artist-api-config';

/**
 * 加载 API 配置
 */
export function loadAPIConfig(): APIConfig {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            return JSON.parse(stored);
        }
    } catch (error) {
        console.error('Failed to load API config:', error);
    }

    // 默认配置从环境变量读取
    return {
        googleAIKey: import.meta.env.VITE_GOOGLE_AI_API_KEY || '',
        temperature: parseFloat(import.meta.env.VITE_TEMPERATURE || '0.7'),
        maxTokens: parseInt(import.meta.env.VITE_MAX_TOKENS || '2000'),
    };
}

/**
 * 保存 API 配置
 */
export function saveAPIConfig(config: APIConfig): void {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch (error) {
        console.error('Failed to save API config:', error);
    }
}

/**
 * 验证配置
 */
export function validateAPIConfig(config: APIConfig): { valid: boolean; message: string } {
    if (!config.googleAIKey || config.googleAIKey.startsWith('your_')) {
        return { valid: false, message: 'Google AI API Key 未配置' };
    }
    return { valid: true, message: '配置有效' };
}
