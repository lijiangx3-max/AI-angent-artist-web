import { PenTool, Sparkles, ArrowRight } from 'lucide-react';
import { useCanvasStore, WorkspaceTab } from '../store/canvasStore';

/**
 * 顶部工作区 Tab 导航栏
 * 切换「手工绘图」和「AI 生图」两个工作区
 */
const WorkspaceTabBar = () => {
    const { activeWorkspace, setActiveWorkspace, setCanvasSnapshot } = useCanvasStore();

    /**
     * 切换到 AI 生图界面时，自动截取当前画布快照
     */
    const handleSwitchToGeneration = () => {
        // 尝试从全局暴露的画布导出方法截图
        const snapshot = (window as any).exportCanvasImage?.();
        if (snapshot) {
            setCanvasSnapshot(snapshot);
        }
        setActiveWorkspace('generation');
    };

    const tabs: { key: WorkspaceTab; icon: React.ReactNode; label: string }[] = [
        {
            key: 'drawing',
            icon: <PenTool className="w-4 h-4" />,
            label: '手工绘图',
        },
        {
            key: 'generation',
            icon: <Sparkles className="w-4 h-4" />,
            label: 'AI 生图',
        },
    ];

    return (
        <div className="flex items-center bg-white/80 backdrop-blur-sm border-b border-gray-200 px-4 py-2 gap-2">
            {/* Logo / 标题 */}
            <div className="flex items-center gap-2 mr-4">
                <div className="w-7 h-7 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-white" />
                </div>
                <span className="text-sm font-bold text-gray-800 hidden sm:block">AI 艺术工作室</span>
            </div>

            {/* Tab 按钮 */}
            <div className="flex items-center bg-gray-100 rounded-xl p-1 gap-1">
                {tabs.map((tab) => (
                    <button
                        key={tab.key}
                        onClick={() => {
                            if (tab.key === 'generation') {
                                handleSwitchToGeneration();
                            } else {
                                setActiveWorkspace(tab.key);
                            }
                        }}
                        className={`
                            flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                            ${activeWorkspace === tab.key
                                ? 'bg-white text-purple-600 shadow-sm'
                                : 'text-gray-500 hover:text-gray-700'
                            }
                        `}
                    >
                        {tab.icon}
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* 快捷操作：一键传至 AI 生图 */}
            {activeWorkspace === 'drawing' && (
                <button
                    onClick={handleSwitchToGeneration}
                    className="ml-auto flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs font-medium rounded-xl hover:opacity-90 transition-opacity shadow-sm"
                    title="将当前画布截图传入 AI 生图界面"
                >
                    <ArrowRight className="w-3.5 h-3.5" />
                    发送到 AI 生图
                </button>
            )}
        </div>
    );
};

export default WorkspaceTabBar;
