/**
 * 图像生成服务
 * 支持多模型：Gemini（Google）和 智谱AI（CogView）
 */

import { useCanvasStore, ImageGenModel } from '../store/canvasStore';

// Gemini 图像生成模型
const GEMINI_IMAGE_MODEL = 'gemini-2.0-flash-preview-image-generation';
const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

// 智谱AI CogView 图像生成
const ZHIPU_IMAGE_MODEL = 'cogview-3-flash';
const ZHIPU_API_BASE = 'https://open.bigmodel.cn/api/paas/v4';

export class ImageGenerationService {

    /**
     * 根据当前选择的模型生成图像
     */
    async generateImage(
        prompt: string,
        options: { width?: number; height?: number } = {}
    ): Promise<string> {
        const model = useCanvasStore.getState().imageGenModel;

        if (model === 'zhipu') {
            return this.generateWithZhipu(prompt, options);
        }
        return this.generateWithGemini(prompt, options);
    }

    /**
     * 使用 Gemini 生成图像
     */
    private async generateWithGemini(
        prompt: string,
        _options: { width?: number; height?: number }
    ): Promise<string> {
        const apiKey = import.meta.env.VITE_GOOGLE_AI_API_KEY || '';
        if (!apiKey || apiKey.startsWith('your_')) {
            throw new Error('Google AI API Key 未配置');
        }

        const url = `${GEMINI_API_BASE}/${GEMINI_IMAGE_MODEL}:generateContent?key=${apiKey}`;

        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{
                    parts: [{ text: prompt }]
                }],
                generationConfig: {
                    responseModalities: ['Text', 'Image'],
                },
            }),
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(
                `Gemini 图像生成失败 (${response.status}): ${errorData?.error?.message || response.statusText}`
            );
        }

        const data = await response.json();

        // 提取图像数据
        const candidates = data.candidates || [];
        for (const candidate of candidates) {
            for (const part of candidate.content?.parts || []) {
                if (part.inlineData) {
                    const { mimeType, data: base64Data } = part.inlineData;
                    return `data:${mimeType};base64,${base64Data}`;
                }
            }
        }

        throw new Error('Gemini 未返回图像数据，请尝试更具体的 prompt');
    }

    /**
     * 使用智谱AI（CogView-3）生成图像
     */
    private async generateWithZhipu(
        prompt: string,
        _options: { width?: number; height?: number }
    ): Promise<string> {
        const apiKey = import.meta.env.VITE_ZHIPU_API_KEY || '';
        if (!apiKey || apiKey.startsWith('your_')) {
            throw new Error('智谱AI API Key 未配置');
        }

        const response = await fetch(`${ZHIPU_API_BASE}/images/generations`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: ZHIPU_IMAGE_MODEL,
                prompt,
            }),
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(
                `智谱AI 图像生成失败 (${response.status}): ${errorData?.error?.message || response.statusText}`
            );
        }

        const data = await response.json();

        // 智谱AI CogView 返回图像 URL
        const imageUrl = data.data?.[0]?.url;
        if (!imageUrl) {
            throw new Error('智谱AI 未返回图像数据，请重试');
        }

        // 将图像URL转为base64以便统一处理
        const imageResponse = await fetch(imageUrl);
        const blob = await imageResponse.blob();
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
        });
    }

    /**
     * 获取当前生图模型名称（用于 UI 显示）
     */
    getCurrentModelName(): string {
        const model = useCanvasStore.getState().imageGenModel;
        return model === 'zhipu' ? '智谱 CogView-3' : 'Gemini 图像生成';
    }

    /**
     * 检查当前选择的模型是否已配置
     */
    isConfigured(model?: ImageGenModel): boolean {
        const activeModel = model || useCanvasStore.getState().imageGenModel;
        if (activeModel === 'zhipu') {
            const apiKey = import.meta.env.VITE_ZHIPU_API_KEY || '';
            return !!(apiKey && !apiKey.startsWith('your_'));
        }
        const apiKey = import.meta.env.VITE_GOOGLE_AI_API_KEY || '';
        return !!(apiKey && !apiKey.startsWith('your_'));
    }
}

export const imageGenerationService = new ImageGenerationService();
