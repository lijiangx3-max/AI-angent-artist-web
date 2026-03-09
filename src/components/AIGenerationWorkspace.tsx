import { useState, useRef } from 'react';
import { X, Download, RefreshCw, ChevronRight, Upload, Tag, MessageSquare, Wand2, Maximize2 } from 'lucide-react';
import { useCanvasStore } from '../store/canvasStore';
import { imageGenerationService } from '../services/image-generation-service';
import { aiService } from '../services/ai-service';

/**
 * AI 生图工作区
 * 包含：画布快照预览 + 标注工具 + AI 对话确认指令 + 参数区 + 历史图库
 */
const AIGenerationWorkspace = () => {
    const {
        canvasSnapshot, setCanvasSnapshot,
        generatedImages, addGeneratedImage,
        imageGenModel, chatModel,
        setActiveWorkspace
    } = useCanvasStore();

    // 对话消息
    const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'ai'; text: string }[]>([]);
    const [chatInput, setChatInput] = useState('');
    const [isChatLoading, setIsChatLoading] = useState(false);

    // 生图参数
    const [prompt, setPrompt] = useState('');
    const [tags, setTags] = useState<string[]>([]);
    const [tagInput, setTagInput] = useState('');
    const [referenceImage, setReferenceImage] = useState<string | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);

    // 放大预览
    const [enlargedImage, setEnlargedImage] = useState<string | null>(null);

    // 标注画图状态
    const [isMarkupMode, setIsMarkupMode] = useState(false);
    const [markupNotes, setMarkupNotes] = useState('');

    const fileInputRef = useRef<HTMLInputElement>(null);
    const chatEndRef = useRef<HTMLDivElement>(null);

    // 添加关键词标签
    const handleAddTag = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && tagInput.trim()) {
            e.preventDefault();
            if (!tags.includes(tagInput.trim())) {
                setTags([...tags, tagInput.trim()]);
            }
            setTagInput('');
        }
    };

    const removeTag = (tag: string) => setTags(tags.filter(t => t !== tag));

    // 上传参考图
    const handleReferenceUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onloadend = () => setReferenceImage(reader.result as string);
        reader.readAsDataURL(file);
    };

    // 与 AI 对话确认生图指令
    const handleChatSend = async () => {
        if (!chatInput.trim() || isChatLoading) return;
        const userText = chatInput.trim();
        setChatInput('');
        const newMessages = [...chatMessages, { role: 'user' as const, text: userText }];
        setChatMessages(newMessages);
        setIsChatLoading(true);

        try {
            // 将画布快照 + 标注备注 + 对话历史传给 AI
            const contextText = markupNotes
                ? `[用户标注说明]: ${markupNotes}\n\n${userText}`
                : userText;

            const aiMessages = [{ role: 'user' as const, content: contextText }];
            const response = await aiService.chat(aiMessages, canvasSnapshot || undefined);

            const aiText = response.message;
            setChatMessages([...newMessages, { role: 'ai', text: aiText }]);

            // 如果 AI 输出了建议的 prompt，自动填入生图输入框
            const promptMatch = aiText.match(/(?:生图指令|prompt|Prompt)[：:]\s*(.+?)(?:\n|$)/i);
            if (promptMatch) {
                setPrompt(promptMatch[1].trim());
            }
        } catch (err) {
            setChatMessages([...newMessages, { role: 'ai', text: `❌ 调用失败: ${err instanceof Error ? err.message : '未知错误'}` }]);
        } finally {
            setIsChatLoading(false);
            setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
        }
    };

    // 执行生图
    const handleGenerate = async () => {
        const finalPrompt = [
            prompt,
            ...tags,
            referenceImage ? '（含参考图）' : '',
            markupNotes ? `标注说明：${markupNotes}` : ''
        ].filter(Boolean).join('，');

        if (!finalPrompt.trim()) {
            alert('请输入生图描述或关键词');
            return;
        }

        setIsGenerating(true);
        try {
            const imageUrl = await imageGenerationService.generateImage(finalPrompt);
            addGeneratedImage({
                id: `gen_${Date.now()}`,
                url: imageUrl,
                prompt: finalPrompt,
                model: imageGenModel,
                createdAt: Date.now()
            });
        } catch (err) {
            alert(`生图失败: ${err instanceof Error ? err.message : '未知错误'}`);
        } finally {
            setIsGenerating(false);
        }
    };

    // 下载图像
    const downloadImage = (url: string, filename: string) => {
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
    };

    return (
        <div className="flex flex-col h-full bg-gradient-to-br from-gray-50 to-purple-50">
            <div className="flex flex-1 overflow-hidden gap-4 p-4">

                {/* ========== 左侧：画布快照 + 标注 ========== */}
                <div className="flex-1 flex flex-col gap-3 min-w-0">
                    <div className="bg-white rounded-2xl shadow-lg flex-1 flex flex-col overflow-hidden">
                        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                            <span className="text-sm font-semibold text-gray-700">画布快照</span>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => setIsMarkupMode(!isMarkupMode)}
                                    className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${isMarkupMode
                                        ? 'bg-orange-500 text-white border-orange-500'
                                        : 'border-gray-200 text-gray-500 hover:border-orange-400'}`}
                                >
                                    ✏️ {isMarkupMode ? '退出标注' : '添加标注'}
                                </button>
                                <button
                                    onClick={() => setCanvasSnapshot(null)}
                                    className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 text-gray-400 hover:text-red-400 transition-colors"
                                >
                                    清除
                                </button>
                            </div>
                        </div>

                        {/* 快照展示区 */}
                        <div className="flex-1 flex items-center justify-center p-4 relative overflow-hidden bg-gray-50">
                            {canvasSnapshot ? (
                                <div className="relative max-w-full max-h-full">
                                    <img
                                        src={canvasSnapshot}
                                        alt="画布快照"
                                        className="max-w-full max-h-[calc(100vh-400px)] object-contain rounded-xl shadow-md"
                                    />
                                </div>
                            ) : (
                                <div className="text-center text-gray-400">
                                    <div className="w-20 h-20 mx-auto mb-4 bg-gray-100 rounded-2xl flex items-center justify-center">
                                        <Upload className="w-8 h-8 text-gray-300" />
                                    </div>
                                    <p className="text-sm font-medium">尚未导入画布快照</p>
                                    <p className="text-xs mt-1">在手工绘图界面点击「发送到 AI 生图」</p>
                                    <button
                                        onClick={() => setActiveWorkspace('drawing')}
                                        className="mt-3 text-xs text-purple-500 underline"
                                    >
                                        返回绘图界面
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* 标注备注输入（仅在标注模式下显示） */}
                        {isMarkupMode && (
                            <div className="px-4 pb-4 pt-2 border-t border-orange-100 bg-orange-50">
                                <p className="text-xs text-orange-600 font-medium mb-1.5">📌 添加修改说明（会附加到生图指令）</p>
                                <textarea
                                    value={markupNotes}
                                    onChange={(e) => setMarkupNotes(e.target.value)}
                                    placeholder="例如：左上角人物的衣服改为红色、背景需要更多植物..."
                                    className="w-full bg-white border border-orange-200 rounded-xl px-3 py-2 text-xs resize-none focus:outline-none focus:ring-2 focus:ring-orange-300"
                                    rows={3}
                                />
                            </div>
                        )}
                    </div>

                    {/* 历史生成图库 */}
                    {generatedImages.length > 0 && (
                        <div className="bg-white rounded-2xl shadow-lg p-4">
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-sm font-semibold text-gray-700">生成历史</span>
                                <span className="text-xs text-gray-400">{generatedImages.length} 张</span>
                            </div>
                            <div className="flex gap-3 overflow-x-auto pb-1">
                                {generatedImages.map((img) => (
                                    <div key={img.id} className="relative flex-shrink-0 group">
                                        <img
                                            src={img.url}
                                            alt="生成图"
                                            className="w-24 h-24 object-cover rounded-xl cursor-pointer hover:opacity-90 transition-opacity"
                                            onClick={() => setEnlargedImage(img.url)}
                                        />
                                        {/* 操作按钮 */}
                                        <div className="absolute inset-0 rounded-xl bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1">
                                            <button
                                                onClick={() => setEnlargedImage(img.url)}
                                                className="p-1 bg-white/90 rounded-lg hover:bg-white"
                                                title="放大查看"
                                            >
                                                <Maximize2 className="w-3 h-3 text-gray-700" />
                                            </button>
                                            <button
                                                onClick={() => downloadImage(img.url, `ai-generated-${img.id}.png`)}
                                                className="p-1 bg-white/90 rounded-lg hover:bg-white"
                                                title="下载"
                                            >
                                                <Download className="w-3 h-3 text-gray-700" />
                                            </button>
                                        </div>
                                        <div className="text-[10px] text-gray-400 mt-1 text-center truncate w-24">
                                            {img.model === 'zhipu' ? '智谱' : 'Gemini'}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* ========== 右侧：AI 对话 + 生图参数 ========== */}
                <div className="w-96 flex flex-col gap-3">

                    {/* AI 对话区 */}
                    <div className="bg-white rounded-2xl shadow-lg flex flex-col flex-1 overflow-hidden min-h-0">
                        <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-100">
                            <MessageSquare className="w-4 h-4 text-purple-500" />
                            <span className="text-sm font-semibold text-gray-700">AI 创意对话</span>
                            <span className="ml-auto text-[10px] bg-purple-50 text-purple-500 px-2 py-0.5 rounded-full">
                                {chatModel === 'zhipu' ? '智谱 GLM-4' : 'Gemini'}
                            </span>
                        </div>

                        {/* 对话历史 */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-[180px] max-h-[280px]">
                            {chatMessages.length === 0 ? (
                                <div className="text-center text-gray-400 text-xs mt-8">
                                    <MessageSquare className="w-8 h-8 mx-auto mb-2 text-gray-200" />
                                    <p>跟 AI 描述你的创意想法</p>
                                    <p className="mt-1">AI 会帮你整理成生图指令</p>
                                </div>
                            ) : (
                                chatMessages.map((msg, i) => (
                                    <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`max-w-[85%] rounded-2xl px-3 py-2 text-xs leading-relaxed ${msg.role === 'user'
                                            ? 'bg-gradient-to-br from-purple-500 to-pink-500 text-white'
                                            : 'bg-gray-50 border border-gray-100 text-gray-800'}`}>
                                            {msg.text}
                                        </div>
                                    </div>
                                ))
                            )}
                            {isChatLoading && (
                                <div className="flex justify-start">
                                    <div className="bg-gray-50 rounded-2xl px-3 py-2 border border-gray-100">
                                        <div className="flex items-center gap-2 text-xs text-gray-400">
                                            <div className="animate-spin w-3 h-3 border-2 border-purple-300 border-t-purple-600 rounded-full" />
                                            AI 思考中...
                                        </div>
                                    </div>
                                </div>
                            )}
                            <div ref={chatEndRef} />
                        </div>

                        {/* 对话输入 */}
                        <div className="p-3 border-t border-gray-100">
                            <div className="flex gap-2">
                                <textarea
                                    value={chatInput}
                                    onChange={(e) => setChatInput(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                                            e.preventDefault();
                                            handleChatSend();
                                        }
                                    }}
                                    placeholder="描述你的想法，AI 帮你提炼生图指令..."
                                    className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs resize-none focus:outline-none focus:ring-2 focus:ring-purple-300"
                                    rows={2}
                                    disabled={isChatLoading}
                                />
                                <button
                                    onClick={handleChatSend}
                                    disabled={!chatInput.trim() || isChatLoading}
                                    className={`px-3 rounded-xl transition-all ${chatInput.trim() && !isChatLoading
                                        ? 'bg-gradient-to-br from-purple-500 to-pink-500 text-white hover:opacity-90'
                                        : 'bg-gray-100 text-gray-300 cursor-not-allowed'}`}
                                >
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* 生图参数区 */}
                    <div className="bg-white rounded-2xl shadow-lg p-4 space-y-3">
                        <div className="flex items-center gap-2 pb-1 border-b border-gray-100">
                            <Wand2 className="w-4 h-4 text-pink-500" />
                            <span className="text-sm font-semibold text-gray-700">生图参数</span>
                            <span className="ml-auto text-[10px] bg-pink-50 text-pink-500 px-2 py-0.5 rounded-full">
                                {imageGenModel === 'zhipu' ? '智谱 CogView-3' : 'Gemini'}
                            </span>
                        </div>

                        {/* 生图 Prompt */}
                        <div>
                            <label className="text-xs text-gray-500 font-medium mb-1.5 block">生图描述</label>
                            <textarea
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                placeholder="描述你想生成的图像，或通过上方 AI 对话自动填入..."
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs resize-none focus:outline-none focus:ring-2 focus:ring-pink-300"
                                rows={3}
                            />
                        </div>

                        {/* 关键词标签 */}
                        <div>
                            <label className="text-xs text-gray-500 font-medium mb-1.5 flex items-center gap-1 block">
                                <Tag className="w-3 h-3" />
                                关键词标签
                            </label>
                            <div className="flex flex-wrap gap-1.5 mb-2">
                                {tags.map((tag) => (
                                    <span key={tag} className="flex items-center gap-1 bg-purple-50 text-purple-600 text-[11px] px-2 py-1 rounded-lg">
                                        {tag}
                                        <button onClick={() => removeTag(tag)} className="hover:text-red-500">
                                            <X className="w-2.5 h-2.5" />
                                        </button>
                                    </span>
                                ))}
                            </div>
                            <input
                                type="text"
                                value={tagInput}
                                onChange={(e) => setTagInput(e.target.value)}
                                onKeyDown={handleAddTag}
                                placeholder="输入关键词，回车添加..."
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-purple-300"
                            />
                        </div>

                        {/* 上传参考图 */}
                        <div>
                            <label className="text-xs text-gray-500 font-medium mb-1.5 flex items-center gap-1 block">
                                <Upload className="w-3 h-3" />
                                参考图
                            </label>
                            {referenceImage ? (
                                <div className="relative inline-block">
                                    <img src={referenceImage} alt="参考图" className="w-20 h-20 object-cover rounded-xl" />
                                    <button
                                        onClick={() => setReferenceImage(null)}
                                        className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center"
                                    >
                                        <X className="w-3 h-3" />
                                    </button>
                                </div>
                            ) : (
                                <button
                                    onClick={() => fileInputRef.current?.click()}
                                    className="w-full border-2 border-dashed border-gray-200 rounded-xl py-3 text-xs text-gray-400 hover:border-purple-300 hover:text-purple-400 transition-colors"
                                >
                                    点击上传参考图
                                </button>
                            )}
                            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleReferenceUpload} />
                        </div>

                        {/* 生图按钮 */}
                        <button
                            onClick={handleGenerate}
                            disabled={isGenerating}
                            className={`w-full py-3 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 ${isGenerating
                                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                : 'bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:opacity-90 shadow-lg shadow-purple-200'}`}
                        >
                            {isGenerating ? (
                                <>
                                    <RefreshCw className="w-4 h-4 animate-spin" />
                                    AI 生图中...
                                </>
                            ) : (
                                <>
                                    <Wand2 className="w-4 h-4" />
                                    立即生图
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* 放大预览蒙层 */}
            {enlargedImage && (
                <div
                    className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-8"
                    onClick={() => setEnlargedImage(null)}
                >
                    <div className="relative max-w-4xl max-h-full">
                        <img src={enlargedImage} alt="放大预览" className="max-w-full max-h-[85vh] object-contain rounded-2xl" />
                        <div className="absolute top-4 right-4 flex gap-2">
                            <button
                                onClick={(e) => { e.stopPropagation(); downloadImage(enlargedImage, 'ai-generated.png'); }}
                                className="p-2.5 bg-white/90 rounded-xl hover:bg-white transition-colors"
                                title="下载"
                            >
                                <Download className="w-4 h-4 text-gray-700" />
                            </button>
                            <button
                                onClick={() => setEnlargedImage(null)}
                                className="p-2.5 bg-white/90 rounded-xl hover:bg-white transition-colors"
                            >
                                <X className="w-4 h-4 text-gray-700" />
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AIGenerationWorkspace;
