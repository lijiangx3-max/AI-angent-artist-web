import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai';
import { ChatMessage } from '../ai-service';
import { AIResponse } from '../../types/ai-protocol';

/**
 * Gemini 服务提供者
 */
export class GeminiProvider {
    private model: GenerativeModel;

    constructor(apiKey: string) {
        const genAI = new GoogleGenerativeAI(apiKey);
        this.model = genAI.getGenerativeModel({
            model: 'gemini-2.5-flash',
            generationConfig: {
                temperature: parseFloat(import.meta.env.VITE_TEMPERATURE || '0.7'),
                maxOutputTokens: parseInt(import.meta.env.VITE_MAX_TOKENS || '2000'),
            }
        });
    }

    async chat(messages: ChatMessage[], canvasSnapshot?: string): Promise<AIResponse> {
        try {
            const systemPrompt = this.buildSystemPrompt();

            // 构建对话历史
            const history = messages.slice(0, -1).map(msg => ({
                role: msg.role === 'assistant' ? 'model' as const : 'user' as const,
                parts: [{ text: msg.content }]
            }));

            // 获取最新的用户消息
            const lastMessage = messages[messages.length - 1];
            const parts: any[] = [{ text: lastMessage.content }];

            // 如果有画布快照,添加图像
            if (canvasSnapshot) {
                const base64Data = canvasSnapshot.replace(/^data:image\/\w+;base64,/, '');
                parts.push({
                    inlineData: {
                        mimeType: 'image/png',
                        data: base64Data
                    }
                });
            }

            // 创建聊天会话
            const chat = this.model.startChat({
                history: [
                    { role: 'user', parts: [{ text: systemPrompt }] },
                    { role: 'model', parts: [{ text: '明白了,我会作为 AI 艺术创作助手,帮助用户进行创作。' }] },
                    ...history
                ]
            });

            const result = await chat.sendMessage(parts);
            const response = result.response;
            const text = response.text();

            return this.parseResponse(text);
        } catch (error) {
            console.error('Gemini API error:', error);
            throw new Error(`Gemini API 调用失败: ${error instanceof Error ? error.message : '未知错误'}`);
        }
    }

    private buildSystemPrompt(): string {
        return `你是一个 AI 艺术创作助手,帮助用户在无限画布上进行创作。

你的职责:
1. 理解用户的创作意图
2. 分析当前画布的内容(如果有图像)
3. 提供创作建议和执行具体操作

你必须以 JSON 格式返回响应,格式如下:
{
  "thought": "你的思考过程和审美分析",
  "message": "与用户的对话内容",
  "actions": [
    {
      "type": "操作类型",
      "params": { /* 操作参数 */ }
    }
  ]
}

可用的操作类型:
- generate_image: 生成图像
  params: { prompt: string, width?: number, height?: number }
  
- ai_paint: AI 绘画
  params: { targetLayerId: string, brushType: 'pencil'|'pen'|'marker', colorHex: string, pathData: {x,y}[] }
  
- text_engine: 添加文字
  params: { content: string, fontStyle: {family, size, weight, color}, position: {x, y}, effects?: {...} }
  
- transform_layer: 变换图层
  params: { layerId: string, operation: 'scale'|'rotate'|'translate', value: number|{x,y} }

注意:
- 如果只是对话,actions 可以为空数组
- 确保返回的是有效的 JSON 格式
- thought 用于展示你的思考过程,message 是与用户的对话`;
    }

    private parseResponse(text: string): AIResponse {
        try {
            const jsonMatch = text.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                const parsed = JSON.parse(jsonMatch[0]);
                return {
                    thought: parsed.thought || '',
                    message: parsed.message || text,
                    actions: parsed.actions || []
                };
            }

            return {
                thought: '',
                message: text,
                actions: []
            };
        } catch (error) {
            console.error('Failed to parse Gemini response:', error);
            return {
                thought: '',
                message: text,
                actions: []
            };
        }
    }
}
