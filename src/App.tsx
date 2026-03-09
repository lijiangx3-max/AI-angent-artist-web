import { useEffect } from 'react';
import InfiniteCanvas from './components/InfiniteCanvas';
import ToolPanel from './components/ToolPanel';
import LayerPanel from './components/LayerPanel';
import AIChatPanel from './components/AIChatPanel';
import AIStatusIndicator from './components/AIStatusIndicator';
import WorkspaceTabBar from './components/WorkspaceTabBar';
import ModelSelectorPanel from './components/ModelSelectorPanel';
import AIGenerationWorkspace from './components/AIGenerationWorkspace';
import { useCanvasStore } from './store/canvasStore';

function App() {
    const { saveHistory, activeWorkspace } = useCanvasStore();

    // 键盘快捷键
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Ctrl/Cmd + Z: 撤销
            if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
                e.preventDefault();
                useCanvasStore.getState().undo();
            }
            // Ctrl/Cmd + Shift + Z: 重做
            if ((e.ctrlKey || e.metaKey) && e.key === 'z' && e.shiftKey) {
                e.preventDefault();
                useCanvasStore.getState().redo();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    return (
        <div className="flex flex-col h-screen bg-gradient-to-br from-gray-50 to-gray-100">
            {/* 顶部工作区 Tab 导航 */}
            <WorkspaceTabBar />

            {/* 主内容区：根据激活 Tab 条件渲染 */}
            <div className="flex flex-1 overflow-hidden">

                {/* ===== 手工绘图界面 ===== */}
                {activeWorkspace === 'drawing' && (
                    <>
                        {/* 左侧工具栏 */}
                        <div className="w-20 bg-white m-3 rounded-2xl shadow-lg flex-shrink-0">
                            <ToolPanel />
                        </div>

                        {/* 中央画板区域 */}
                        <div className="flex-1 relative p-3">
                            <div className="h-full bg-white rounded-2xl shadow-lg overflow-hidden">
                                <InfiniteCanvas />
                                <AIStatusIndicator />
                            </div>
                        </div>

                        {/* 右侧面板 */}
                        <div className="w-80 m-3 flex flex-col gap-3 flex-shrink-0">
                            {/* 模型配置 */}
                            <ModelSelectorPanel />

                            {/* 图层面板 */}
                            <div className="flex-1 bg-white rounded-2xl shadow-lg overflow-hidden">
                                <LayerPanel />
                            </div>

                            {/* AI 对话面板 */}
                            <div className="h-96 bg-white rounded-2xl shadow-lg overflow-hidden">
                                <AIChatPanel />
                            </div>
                        </div>
                    </>
                )}

                {/* ===== AI 生图界面 ===== */}
                {activeWorkspace === 'generation' && (
                    <AIGenerationWorkspace />
                )}
            </div>
        </div>
    );
}

export default App;
