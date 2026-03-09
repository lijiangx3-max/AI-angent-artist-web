import { AIResponse } from '../types/ai-protocol';
import { GeminiProvider } from './providers/gemini-provider';
import { ZhipuProvider } from './providers/zhipu-provider';
import { useCanvasStore, ChatModel } from '../store/canvasStore';

/**
 * 聊天消息
 */
export interface ChatMessage {
    role: 'user' | 'assistant' | 'system';
    content: string;
    imageData?: string;  // base64 图像数据
}

/**
 * AI 服务
 * 支持多模型切换：Gemini 和 智谱AI（GLM）
 */
class AIService {
    private geminiProvider: GeminiProvider | null = null;
    private zhipuProvider: ZhipuProvider | null = null;

    /**
     * 获取当前激活的聊天 Provider
     */
    private getProvider(model?: ChatModel): GeminiProvider | ZhipuProvider {
        // 优先使用传入的模型，否则从全局 store 读取
        const activeModel = model || useCanvasStore.getState().chatModel;

        if (activeModel === 'zhipu') {
            if (!this.zhipuProvider) {
                const apiKey = import.meta.env.VITE_ZHIPU_API_KEY || '';
                if (!apiKey || apiKey.startsWith('your_')) {
                    throw new Error('智谱AI API Key 未配置，请在 .env 文件中设置 VITE_ZHIPU_API_KEY');
                }
                this.zhipuProvider = new ZhipuProvider(apiKey);
            }
            return this.zhipuProvider;
        }

        // 默认 Gemini
        if (!this.geminiProvider) {
            const apiKey = import.meta.env.VITE_GOOGLE_AI_API_KEY || '';
            if (!apiKey || apiKey.startsWith('your_')) {
                throw new Error('Google AI API Key 未配置，请在 .env 文件中设置 VITE_GOOGLE_AI_API_KEY');
            }
            this.geminiProvider = new GeminiProvider(apiKey);
        }
        return this.geminiProvider;
    }

    /**
     * 发送聊天请求
     */
    async chat(messages: ChatMessage[], canvasSnapshot?: string): Promise<AIResponse> {
        return this.getProvider().chat(messages, canvasSnapshot);
    }

    /**
     * 获取当前模型名称（用于 UI 显示）
     */
    getCurrentModelName(): string {
        const model = useCanvasStore.getState().chatModel;
        return model === 'zhipu' ? '智谱 GLM-4' : 'Gemini 2.5 Flash';
    }

    /**
     * 检查指定模型是否已配置
     */
    isConfigured(model?: ChatModel): boolean {
        const activeModel = model || useCanvasStore.getState().chatModel;
        if (activeModel === 'zhipu') {
            const apiKey = import.meta.env.VITE_ZHIPU_API_KEY || '';
            return !!(apiKey && !apiKey.startsWith('your_'));
        }
        const apiKey = import.meta.env.VITE_GOOGLE_AI_API_KEY || '';
        return !!(apiKey && !apiKey.startsWith('your_'));
    }
}

export const aiService = new AIService();
