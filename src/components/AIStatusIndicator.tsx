import { Loader2, Sparkles } from 'lucide-react';
import { useCanvasStore } from '../store/canvasStore';

const AIStatusIndicator = () => {
    const { aiStatus } = useCanvasStore();

    if (!aiStatus.isWorking) return null;

    return (
        <div className="absolute top-6 left-1/2 transform -translate-x-1/2 z-50">
            <div className="glass-effect rounded-full px-6 py-3.5 shadow-xl ai-working-indicator border-2 border-purple-200">
                <div className="flex items-center gap-3">
                    <Loader2 className="w-5 h-5 animate-spin text-purple-600" />
                    <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-purple-500" />
                            <span className="text-gray-800 font-semibold text-sm">
                                AI 正在创作中...
                            </span>
                        </div>
                        {aiStatus.currentTask && (
                            <span className="text-gray-600 text-xs mt-0.5">
                                {aiStatus.currentTask}
                            </span>
                        )}
                    </div>
                    {aiStatus.progress !== undefined && (
                        <div className="ml-2">
                            <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-purple rounded-full transition-all duration-300"
                                    style={{ width: `${aiStatus.progress}%` }}
                                />
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AIStatusIndicator;
