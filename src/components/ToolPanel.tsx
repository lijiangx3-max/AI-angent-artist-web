import { useCanvasStore } from '../store/canvasStore';
import { ToolType, BrushType } from '../types/canvas';
import {
    PencilIcon,
    PenIcon,
    MarkerIcon,
    EraserIcon,
    TextIcon,
    SelectIcon,
    UndoIcon,
    RedoIcon
} from './icons';

const ToolPanel = () => {
    const {
        activeTool,
        brushConfig,
        setActiveTool,
        setBrushPreset,
        setBrushConfig,
        undo,
        redo,
        canUndo,
        canRedo
    } = useCanvasStore();



    const brushTools = [
        { type: BrushType.PENCIL, icon: PencilIcon, label: '铅笔', color: '#4A4A4A' },
        { type: BrushType.PEN, icon: PenIcon, label: '钢笔', color: '#2563EB' },
        { type: BrushType.MARKER, icon: MarkerIcon, label: '马克笔', color: '#FBBF24' },
    ];

    const otherTools = [
        { type: ToolType.ERASER, icon: EraserIcon, label: '橡皮擦' },
        { type: ToolType.TEXT, icon: TextIcon, label: '文字' },
        { type: ToolType.SELECT, icon: SelectIcon, label: '选择' },
    ];

    return (
        <div className="flex flex-col h-full p-3 gap-3">
            {/* 画笔工具 */}
            <div className="space-y-2">
                <div className="text-xs font-medium text-gray-500 px-2">画笔</div>
                {brushTools.map((brush) => (
                    <button
                        key={brush.type}
                        onClick={() => {
                            setActiveTool(ToolType.BRUSH);
                            setBrushPreset(brush.type);
                        }}
                        className={`w-full p-3 rounded-xl transition-all hover-lift ${activeTool === ToolType.BRUSH && brushConfig.type === brush.type
                            ? 'bg-gradient-purple text-white shadow-md'
                            : 'bg-gray-50 hover:bg-gray-100 text-gray-700'
                            }`}
                        title={brush.label}
                    >
                        <brush.icon className="w-5 h-5 mx-auto" />
                    </button>
                ))}
            </div>

            {/* 其他工具 */}
            <div className="space-y-2 mt-2">
                <div className="text-xs font-medium text-gray-500 px-2">工具</div>
                {otherTools.map((tool) => (
                    <button
                        key={tool.type}
                        onClick={() => setActiveTool(tool.type)}
                        className={`w-full p-3 rounded-xl transition-all hover-lift ${activeTool === tool.type
                            ? 'bg-gradient-purple text-white shadow-md'
                            : 'bg-gray-50 hover:bg-gray-100 text-gray-700'
                            }`}
                        title={tool.label}
                    >
                        <tool.icon className="w-5 h-5 mx-auto" />
                    </button>
                ))}
            </div>

            {/* 撤销/重做 */}
            <div className="mt-auto space-y-2">
                <button
                    onClick={undo}
                    disabled={!canUndo()}
                    className={`w-full p-3 rounded-xl transition-all ${canUndo()
                        ? 'bg-gray-50 hover:bg-gray-100 text-gray-700 hover-lift'
                        : 'bg-gray-50 text-gray-300 cursor-not-allowed'
                        }`}
                    title="撤销 (Ctrl+Z)"
                >
                    <UndoIcon className="w-5 h-5 mx-auto" />
                </button>
                <button
                    onClick={redo}
                    disabled={!canRedo()}
                    className={`w-full p-3 rounded-xl transition-all ${canRedo()
                        ? 'bg-gray-50 hover:bg-gray-100 text-gray-700 hover-lift'
                        : 'bg-gray-50 text-gray-300 cursor-not-allowed'
                        }`}
                    title="重做 (Ctrl+Shift+Z)"
                >
                    <RedoIcon className="w-5 h-5 mx-auto" />
                </button>
            </div>

            {/* 画笔属性调节 */}
            {activeTool === ToolType.BRUSH && (
                <div className="fixed left-24 top-4 bg-white rounded-2xl p-5 shadow-2xl w-72 border-2 border-purple-200 z-50">
                    <h3 className="text-sm font-semibold text-gray-800 mb-4">画笔属性</h3>

                    {/* 大小 */}
                    <div className="mb-4">
                        <label className="text-xs font-medium text-gray-600">
                            大小: {brushConfig.size}px
                        </label>
                        <input
                            type="range"
                            min="1"
                            max="50"
                            value={brushConfig.size}
                            onChange={(e) => setBrushConfig({ size: Number(e.target.value) })}
                            className="w-full mt-2 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-purple-500"
                        />
                    </div>

                    {/* 不透明度 */}
                    <div className="mb-4">
                        <label className="text-xs font-medium text-gray-600">
                            不透明度: {Math.round(brushConfig.opacity * 100)}%
                        </label>
                        <input
                            type="range"
                            min="0"
                            max="1"
                            step="0.01"
                            value={brushConfig.opacity}
                            onChange={(e) => setBrushConfig({ opacity: Number(e.target.value) })}
                            className="w-full mt-2 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-purple-500"
                        />
                    </div>

                    {/* 颜色 */}
                    <div>
                        <label className="text-xs font-medium text-gray-600">颜色</label>
                        <input
                            type="color"
                            value={brushConfig.color}
                            onChange={(e) => setBrushConfig({ color: e.target.value })}
                            className="w-full mt-2 h-12 rounded-lg cursor-pointer border-2 border-gray-200"
                        />
                    </div>
                </div>
            )}

            {/* 橡皮擦属性调节 */}
            {activeTool === ToolType.ERASER && (
                <div className="fixed left-24 top-4 bg-white rounded-2xl p-5 shadow-2xl w-72 border-2 border-purple-200 z-50">
                    <h3 className="text-sm font-semibold text-gray-800 mb-4">橡皮擦属性</h3>

                    {/* 大小 */}
                    <div className="mb-4">
                        <label className="text-xs font-medium text-gray-600">
                            大小: {brushConfig.size}px
                        </label>
                        <input
                            type="range"
                            min="5"
                            max="100"
                            value={brushConfig.size}
                            onChange={(e) => setBrushConfig({ size: Number(e.target.value) })}
                            className="w-full mt-2 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-purple-500"
                        />
                    </div>

                    <p className="text-xs text-gray-500 mt-3">
                        💡 提示: 橡皮擦会擦除画布上的内容
                    </p>
                </div>
            )}

            {/* 文字工具属性调节 */}
            {activeTool === ToolType.TEXT && (
                <div className="fixed left-24 top-4 bg-white rounded-2xl p-5 shadow-2xl w-72 border-2 border-purple-200 z-50">
                    <h3 className="text-sm font-semibold text-gray-800 mb-4">文字工具</h3>

                    <div className="text-sm text-gray-600 space-y-2">
                        <p>📝 使用方法:</p>
                        <ol className="list-decimal list-inside space-y-1 text-xs text-gray-500">
                            <li>在画布上点击位置</li>
                            <li>输入文字内容</li>
                            <li>点击画布外完成</li>
                        </ol>
                    </div>

                    {/* 颜色 */}
                    <div className="mt-4">
                        <label className="text-xs font-medium text-gray-600">文字颜色</label>
                        <input
                            type="color"
                            value={brushConfig.color}
                            onChange={(e) => setBrushConfig({ color: e.target.value })}
                            className="w-full mt-2 h-12 rounded-lg cursor-pointer border-2 border-gray-200"
                        />
                    </div>
                </div>
            )}
        </div>
    );
};

export default ToolPanel;
