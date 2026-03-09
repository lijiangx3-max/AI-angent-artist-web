import { useCanvasStore } from '../store/canvasStore';
import { LayerType } from '../types/canvas';
import { EyeIcon, EyeOffIcon, LockIcon, UnlockIcon, TrashIcon } from './icons';

const LayerPanel = () => {
    const {
        layers,
        activeLayerId,
        addLayer,
        removeLayer,
        updateLayer,
        setActiveLayer
    } = useCanvasStore();

    const handleAddLayer = () => {
        const newLayer = {
            id: `layer-${Date.now()}`,
            type: LayerType.MANUAL,
            name: `图层 ${layers.length + 1}`,
            visible: true,
            locked: false,
            opacity: 1,
            blendMode: 'normal',
            metadata: {
                createdAt: Date.now(),
                updatedAt: Date.now()
            }
        };
        addLayer(newLayer);
    };

    const getLayerIcon = (type: LayerType) => {
        switch (type) {
            case LayerType.AI_GENERATED:
                return '🤖';
            case LayerType.TEXT:
                return '📝';
            case LayerType.IMAGE:
                return '🖼️';
            default:
                return '✏️';
        }
    };

    return (
        <div className="h-full flex flex-col">
            <div className="p-4 border-b border-gray-100">
                <div className="flex items-center justify-between mb-3">
                    <h2 className="text-sm font-semibold text-gray-800">图层</h2>
                    <button
                        onClick={handleAddLayer}
                        className="px-4 py-2 bg-gradient-purple text-white rounded-xl text-xs font-medium hover-lift shadow-sm"
                    >
                        + 新建图层
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3">
                {layers.length === 0 ? (
                    <div className="text-center text-gray-400 text-sm mt-12">
                        <div className="w-16 h-16 mx-auto mb-3 bg-gray-100 rounded-full flex items-center justify-center">
                            <span className="text-2xl">📝</span>
                        </div>
                        <p className="font-medium">暂无图层</p>
                        <p className="text-xs mt-1">点击"新建图层"开始创作</p>
                    </div>
                ) : (
                    <div className="space-y-2">
                        {[...layers].reverse().map((layer) => (
                            <div
                                key={layer.id}
                                onClick={() => setActiveLayer(layer.id)}
                                className={`p-3 rounded-lg cursor-pointer transition-all ${activeLayerId === layer.id
                                    ? 'bg-blue-600/20 border border-blue-500'
                                    : 'bg-gray-700/50 hover:bg-gray-700 border border-transparent'
                                    }`}
                            >
                                <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center gap-2">
                                        <span className="text-lg">{getLayerIcon(layer.type)}</span>
                                        <span className="text-sm font-medium text-gray-800">
                                            {layer.name}
                                        </span>
                                    </div>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            removeLayer(layer.id);
                                        }}
                                        className="p-1.5 hover:bg-red-50 rounded-lg transition-colors"
                                        title="删除图层"
                                    >
                                        <TrashIcon className="w-4 h-4 text-red-400" />
                                    </button>
                                </div>

                                <div className="flex items-center gap-2">
                                    {/* 可见性 */}
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            updateLayer(layer.id, { visible: !layer.visible });
                                        }}
                                        className="p-1.5 hover:bg-gray-200 rounded-lg transition-colors"
                                        title={layer.visible ? '隐藏' : '显示'}
                                    >
                                        {layer.visible ? (
                                            <EyeIcon className="w-4 h-4 text-gray-600" />
                                        ) : (
                                            <EyeOffIcon className="w-4 h-4 text-gray-400" />
                                        )}
                                    </button>

                                    {/* 锁定 */}
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            updateLayer(layer.id, { locked: !layer.locked });
                                        }}
                                        className="p-1.5 hover:bg-gray-200 rounded-lg transition-colors"
                                        title={layer.locked ? '解锁' : '锁定'}
                                    >
                                        {layer.locked ? (
                                            <LockIcon className="w-4 h-4 text-amber-500" />
                                        ) : (
                                            <UnlockIcon className="w-4 h-4 text-gray-600" />
                                        )}
                                    </button>

                                    {/* 不透明度 */}
                                    <div className="flex-1 flex items-center gap-2">
                                        <span className="text-xs font-medium text-gray-500">
                                            {Math.round(layer.opacity * 100)}%
                                        </span>
                                        <input
                                            type="range"
                                            min="0"
                                            max="1"
                                            step="0.01"
                                            value={layer.opacity}
                                            onChange={(e) => {
                                                e.stopPropagation();
                                                updateLayer(layer.id, {
                                                    opacity: Number(e.target.value),
                                                });
                                            }}
                                            className="flex-1 h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-purple-500"
                                            onClick={(e) => e.stopPropagation()}
                                        />
                                    </div>
                                </div>

                                {/* 混合模式 */}
                                <div className="mt-2">
                                    <label className="text-xs font-medium text-gray-500 mb-1 block">
                                        混合模式
                                    </label>
                                    <select
                                        value={layer.blendMode}
                                        onChange={(e) => {
                                            e.stopPropagation();
                                            updateLayer(layer.id, { blendMode: e.target.value });
                                        }}
                                        onClick={(e) => e.stopPropagation()}
                                        className="w-full px-2 py-1.5 text-xs bg-white border-2 border-gray-200 rounded-lg focus:border-purple-400 focus:outline-none transition-colors cursor-pointer hover:border-gray-300"
                                    >
                                        <optgroup label="基础">
                                            <option value="source-over">正常</option>
                                        </optgroup>
                                        <optgroup label="变暗">
                                            <option value="multiply">正片叠底</option>
                                            <option value="darken">变暗</option>
                                            <option value="color-burn">颜色加深</option>
                                        </optgroup>
                                        <optgroup label="变亮">
                                            <option value="screen">滤色</option>
                                            <option value="lighten">变亮</option>
                                            <option value="color-dodge">颜色减淡</option>
                                        </optgroup>
                                        <optgroup label="对比">
                                            <option value="overlay">叠加</option>
                                            <option value="hard-light">强光</option>
                                            <option value="soft-light">柔光</option>
                                        </optgroup>
                                        <optgroup label="差异">
                                            <option value="difference">差值</option>
                                            <option value="exclusion">排除</option>
                                        </optgroup>
                                    </select>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default LayerPanel;
