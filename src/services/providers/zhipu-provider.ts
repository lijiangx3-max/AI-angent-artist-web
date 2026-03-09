import { ChatMessage } from '../ai-service';
import { AIResponse } from '../../types/ai-protocol';

/**
 * 智谱AI（GLM）服务提供者
 * 兼容 OpenAI 接口格式，使用 GLM-4 进行对话
 */
export class ZhipuProvider {
    private apiKey: string;
    // 智谱AI兼容OpenAI的接口地址
    private baseUrl = 'https://open.bigmodel.cn/api/paas/v4';
    // 默认使用GLM-4-Flash（速度快、性价比高）
    private chatModel = 'glm-4-flash';

    constructor(apiKey: string) {
        this.apiKey = apiKey;
    }

    async chat(messages: ChatMessage[], canvasSnapshot?: string): Promise<AIResponse> {
        try {
            // 构建系统提示
            const systemContent = this.buildSystemPrompt();

            // 构建消息列表
            const apiMessages: any[] = [
                { role: 'system', content: systemContent }
            ];

            // 将历史消息加入（忽略最后一条，稍后单独处理）
            for (let i = 0; i < messages.length - 1; i++) {
                const msg = messages[i];
                apiMessages.push({
                    role: msg.role === 'assistant' ? 'assistant' : 'user',
                    content: msg.content
                });
            }

            // 处理最后一条用户消息（可能含画布快照）
            const lastMessage = messages[messages.length - 1];
            if (canvasSnapshot) {
                // 智谱AI GLM-4V 支持多模态（图文混合）
                const base64Data = canvasSnapshot.replace(/^data:image\/\w+;base64,/, '');
                apiMessages.push({
                    role: 'user',
                    content: [
                        {
                            type: 'image_url',
                            image_url: {
                                url: `data:image/png;base64,${base64Data}`
                            }
                        },
                        {
                            type: 'text',
                            text: lastMessage.content
                        }
                    ]
                });
            } else {
                apiMessages.push({
                    role: 'user',
                    content: lastMessage.content
                });
            }

            // 发起请求
            const response = await fetch(`${this.baseUrl}/chat/completions`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    // 智谱AI兼容OpenAI的Bearer Token授权格式
                    'Authorization': `Bearer ${this.apiKey}`
                },
                body: JSON.stringify({
                    model: canvasSnapshot ? 'glm-4v-flash' : this.chatModel,
                    messages: apiMessages,
                    temperature: parseFloat(import.meta.env.VITE_TEMPERATURE || '0.7'),
                    max_tokens: parseInt(import.meta.env.VITE_MAX_TOKENS || '2000'),
                })
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(
                    `智谱AI API 调用失败 (${response.status}): ${errorData?.error?.message || response.statusText}`
                );
            }

            const data = await response.json();
            const text = data.choices?.[0]?.message?.content || '';

            return this.parseResponse(text);
        } catch (error) {
            console.error('智谱AI API error:', error);
            throw new Error(`智谱AI API 调用失败: ${error instanceof Error ? error.message : '未知错误'}`);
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
            console.error('解析智谱AI响应失败:', error);
            return {
                thought: '',
                message: text,
                actions: []
            };
        }
    }
}
