import { Cpu, Image as ImageIcon, ChevronDown } from 'lucide-react';
import { useCanvasStore, ChatModel, ImageGenModel } from '../store/canvasStore';

// 对话模型选项
const CHAT_MODELS: { value: ChatModel; label: string; desc: string }[] = [
    { value: 'gemini', label: 'Gemini 2.5 Flash', desc: 'Google · 多模态强' },
    { value: 'zhipu', label: '智谱 GLM-4', desc: '智谱AI · 中文理解强' },
];

// 生图模型选项
const IMAGE_MODELS: { value: ImageGenModel; label: string; desc: string }[] = [
    { value: 'gemini', label: 'Gemini 图像生成', desc: 'Google · 质量高' },
    { value: 'zhipu', label: '智谱 CogView-3', desc: '智谱AI · 速度快' },
];

/**
 * 模型选择面板
 * 允许用户独立选择「对话模型」和「生图模型」，实现混合调度
 */
const ModelSelectorPanel = () => {
    const { chatModel, imageGenModel, setChatModel, setImageGenModel } = useCanvasStore();

    return (
        <div className="bg-white rounded-2xl shadow-lg p-4 space-y-3">
            {/* 标题 */}
            <div className="flex items-center gap-2 pb-1 border-b border-gray-100">
                <Cpu className="w-4 h-4 text-purple-500" />
                <span className="text-xs font-semibold text-gray-700">模型配置</span>
            </div>

            {/* 对话模型选择 */}
            <div className="space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs text-gray-500 font-medium">
                    <span className="w-4 h-4 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-[10px]">💬</span>
                    对话模型
                </label>
                <div className="relative">
                    <select
                        value={chatModel}
                        onChange={(e) => setChatModel(e.target.value as ChatModel)}
                        className="w-full appearance-none bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 pr-8 text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-300 cursor-pointer"
                    >
                        {CHAT_MODELS.map((m) => (
                            <option key={m.value} value={m.value}>
                                {m.label} — {m.desc}
                            </option>
                        ))}
                    </select>
                    <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
                </div>
            </div>

            {/* 生图模型选择 */}
            <div className="space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs text-gray-500 font-medium">
                    <ImageIcon className="w-3.5 h-3.5 text-pink-500" />
                    生图模型
                </label>
                <div className="relative">
                    <select
                        value={imageGenModel}
                        onChange={(e) => setImageGenModel(e.target.value as ImageGenModel)}
                        className="w-full appearance-none bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 pr-8 text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-300 cursor-pointer"
                    >
                        {IMAGE_MODELS.map((m) => (
                            <option key={m.value} value={m.value}>
                                {m.label} — {m.desc}
                            </option>
                        ))}
                    </select>
                    <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
                </div>
            </div>

            {/* 当前配置提示 */}
            <div className="text-[10px] text-gray-400 bg-purple-50 rounded-lg px-3 py-1.5 leading-relaxed">
                💡 对话和生图可以使用不同模型，灵活搭配
            </div>
        </div>
    );
};

export default ModelSelectorPanel;
