import { useState } from 'react';
import { Send, Sparkles } from 'lucide-react';
import { useCanvasStore } from '../store/canvasStore';
import { useAIActionExecutor } from '../hooks/useAIActionExecutor';
import { aiService } from '../services/ai-service';

// 模型显示名称映射
const MODEL_LABELS: Record<string, string> = {
    gemini: 'Gemini 2.5 Flash',
    zhipu: '智谱 GLM-4',
};

const AIChatPanel = () => {
    const { chatHistory, addChatMessage, setAIStatus, chatModel } = useCanvasStore();
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { execute: executeActions } = useAIActionExecutor();
    const modelLabel = MODEL_LABELS[chatModel] || chatModel;

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const canvasSnapshot = (window as any).exportCanvasImage?.();

        const userMessage = {
            role: 'user' as const,
            content: input,
            timestamp: Date.now(),
            canvasSnapshot
        };

        addChatMessage(userMessage);
        const userInput = input;
        setInput('');
        setIsLoading(true);

        setAIStatus({
            isWorking: true,
            currentTask: `正在与 ${modelLabel} 对话...`,
            progress: 30
        });

        try {
            // 构建聊天消息格式
            const messages = chatHistory
                .filter(msg => msg.role === 'user')
                .map(msg => ({
                    role: 'user' as const,
                    content: msg.content,
                }));
            messages.push({ role: 'user', content: userInput });

            // 调用真实 Gemini API
            const aiResponse = await aiService.chat(messages, canvasSnapshot);

            setAIStatus({ progress: 80, currentTask: '执行操作...' });

            const aiMessage = {
                role: 'ai' as const,
                content: aiResponse,
                timestamp: Date.now(),
            };

            addChatMessage(aiMessage);

            // 执行 AI 动作
            if (aiResponse.actions.length > 0) {
                await executeActions(aiResponse.actions);
            } else {
                setAIStatus({ isWorking: false });
            }
        } catch (error) {
            console.error('AI 调用失败:', error);

            const errorMessage = {
                role: 'ai' as const,
                content: {
                    thought: '',
                    message: `调用失败: ${error instanceof Error ? error.message : '未知错误'}`,
                    actions: [],
                },
                timestamp: Date.now(),
            };

            addChatMessage(errorMessage);
            setAIStatus({ isWorking: false });
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.nativeEvent.isComposing) return;
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <div className="h-full flex flex-col">
            <div className="p-4 border-b border-gray-100">
                <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-purple-500" />
                    <h2 className="text-sm font-semibold text-gray-800">AI 创作助手</h2>
                    <span className="ml-auto text-[10px] bg-purple-50 text-purple-500 px-2 py-0.5 rounded-full">
                        {modelLabel}
                    </span>
                </div>
            </div>

            {/* 对话历史 */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {chatHistory.length === 0 ? (
                    <div className="text-center text-gray-400 text-sm mt-12">
                        <div className="w-16 h-16 mx-auto mb-3 bg-gradient-to-br from-purple-100 to-pink-100 rounded-full flex items-center justify-center">
                            <Sparkles className="w-8 h-8 text-purple-400" />
                        </div>
                        <p className="font-medium">与 AI 开始对话</p>
                        <p className="text-xs mt-1">我会帮助你完成创作</p>
                    </div>
                ) : (
                    chatHistory.map((msg, index) => (
                        <div
                            key={index}
                            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                            {msg.role === 'user' ? (
                                <div className="bg-gradient-purple text-white rounded-2xl px-4 py-2.5 max-w-[80%] shadow-sm">
                                    <p className="text-sm">{msg.content}</p>
                                </div>
                            ) : (
                                <div className="bg-gray-50 rounded-2xl px-4 py-3 max-w-[85%] border border-gray-100">
                                    {msg.content.thought && (
                                        <details className="mb-2">
                                            <summary className="text-xs text-gray-500 cursor-pointer hover:text-gray-700 font-medium">
                                                💭 思考过程
                                            </summary>
                                            <p className="text-xs text-gray-500 mt-1.5 italic pl-4 border-l-2 border-purple-200">
                                                {msg.content.thought}
                                            </p>
                                        </details>
                                    )}

                                    <p className="text-sm text-gray-800 whitespace-pre-wrap leading-relaxed">
                                        {msg.content.message}
                                    </p>

                                    {msg.content.actions.length > 0 && (
                                        <div className="mt-2.5 pt-2.5 border-t border-gray-200">
                                            <p className="text-xs text-gray-500 mb-1.5 font-medium">
                                                执行了 {msg.content.actions.length} 个操作
                                            </p>
                                            {msg.content.actions.map((action, i) => (
                                                <div key={i} className="text-xs text-purple-600 flex items-center gap-1">
                                                    <span className="w-1 h-1 bg-purple-400 rounded-full"></span>
                                                    {action.type}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    ))
                )}

                {/* 加载中指示 */}
                {isLoading && (
                    <div className="flex justify-start">
                        <div className="bg-gray-50 rounded-2xl px-4 py-3 border border-gray-100">
                            <div className="flex items-center gap-2 text-sm text-gray-500">
                                <div className="animate-spin w-4 h-4 border-2 border-purple-300 border-t-purple-600 rounded-full"></div>
                                {modelLabel} 思考中...
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* 输入框 */}
            <div className="p-4 border-t border-gray-100">
                <div className="flex gap-2">
                    <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="描述你的创作想法..."
                        className="flex-1 bg-gray-50 text-gray-800 rounded-xl px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-purple-300 focus:bg-white border border-gray-200 placeholder-gray-400"
                        rows={2}
                        disabled={isLoading}
                    />
                    <button
                        onClick={handleSend}
                        disabled={!input.trim() || isLoading}
                        className={`px-4 rounded-xl transition-all ${input.trim() && !isLoading
                            ? 'bg-gradient-purple hover-lift text-white shadow-sm'
                            : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                            }`}
                    >
                        <Send className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AIChatPanel;
