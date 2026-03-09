import { useEffect, useRef, useState, useCallback } from 'react';
import { Canvas, PencilBrush } from 'fabric';
import { useCanvasStore } from '../store/canvasStore';
import { ToolType, LayerType } from '../types/canvas';

// 画布尺寸配置 (A4 尺寸,像素)
const CANVAS_WIDTH = 1200;
const CANVAS_HEIGHT = 1600;

const InfiniteCanvas = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const fabricCanvasRef = useRef<Canvas | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const [zoom, setZoom] = useState(1);

    // 使用 ref 存储最新的 store 值,避免闭包问题
    const activeLayerIdRef = useRef<string | null>(null);
    const layersRef = useRef<any[]>([]);

    const {
        activeTool,
        brushConfig,
        saveHistory,
        activeLayerId,
        layers,
    } = useCanvasStore();

    // 同步 ref 值
    useEffect(() => {
        activeLayerIdRef.current = activeLayerId;
        layersRef.current = layers;
    }, [activeLayerId, layers]);

    // 初始化 Fabric.js Canvas
    useEffect(() => {
        if (!canvasRef.current || fabricCanvasRef.current) return;

        console.log('Initializing Fabric.js Canvas...');

        try {
            const canvas = new Canvas(canvasRef.current, {
                width: CANVAS_WIDTH,
                height: CANVAS_HEIGHT,
                backgroundColor: '#FFFFFF'  // 白色画板
            });

            fabricCanvasRef.current = canvas;
            console.log('Fabric Canvas initialized successfully:', canvas);

            // 暴露画布实例到 window 对象,供 AI 动作执行器使用
            (window as any).fabricCanvas = canvas;

            // 自动创建默认图层
            const store = useCanvasStore.getState();
            if (store.layers.length === 0) {
                store.addLayer({
                    id: `layer-${Date.now()}`,
                    type: LayerType.MANUAL,
                    name: '图层 1',
                    visible: true,
                    locked: false,
                    opacity: 1,
                    blendMode: 'source-over',
                    metadata: {
                        createdAt: Date.now(),
                        updatedAt: Date.now(),
                    },
                });
            }

            return () => {
                console.log('Disposing Fabric Canvas...');
                canvas.dispose();
                fabricCanvasRef.current = null;
                (window as any).fabricCanvas = null;
            };
        } catch (error) {
            console.error('Failed to initialize Fabric Canvas:', error);
        }
    }, []);

    // 更新画笔工具
    useEffect(() => {
        const canvas = fabricCanvasRef.current;
        if (!canvas) {
            console.log('Canvas not ready for brush update');
            return;
        }

        console.log('Updating tool:', activeTool, 'Brush config:', brushConfig);

        if (activeTool === ToolType.BRUSH) {
            canvas.isDrawingMode = true;

            // 创建画笔
            const brush = new PencilBrush(canvas);

            // 设置画笔颜色和大小(带透明度)
            const rgba = hexToRgba(brushConfig.color, brushConfig.opacity);
            brush.color = rgba;
            brush.width = brushConfig.size;

            canvas.freeDrawingBrush = brush;
            console.log('Brush configured:', { color: rgba, width: brushConfig.size });
        } else if (activeTool === ToolType.ERASER) {
            // 橡皮擦:使用白色画笔模拟擦除,支持大小调节
            canvas.isDrawingMode = true;

            const eraser = new PencilBrush(canvas);
            eraser.color = '#FFFFFF';  // 白色,与画板背景相同
            eraser.width = brushConfig.size;  // 使用画笔配置的大小

            canvas.freeDrawingBrush = eraser;
            console.log('Eraser configured with size:', brushConfig.size);
        } else if (activeTool === ToolType.TEXT) {
            // 文字工具:禁用绘图模式,启用文字输入
            canvas.isDrawingMode = false;
            canvas.selection = true;
            console.log('Text tool activated');
        } else {
            canvas.isDrawingMode = false;
            console.log('Drawing mode disabled');
        }

        // 更新光标样式
        updateCursorStyle();
        canvas.renderAll();
    }, [activeTool, brushConfig]);

    // 鼠标滚轮缩放（使用 useCallback 确保引用稳定）
    const handleWheel = useCallback((e: WheelEvent) => {
        e.preventDefault();

        const delta = e.deltaY;

        setZoom(prevZoom => {
            let newZoom = prevZoom;
            if (e.ctrlKey || e.metaKey) {
                newZoom *= 0.999 ** delta;
            } else {
                newZoom += delta > 0 ? -0.1 : 0.1;
            }
            return Math.min(Math.max(0.1, newZoom), 5);
        });
    }, []);

    // 手动注册 wheel 事件，使用 { passive: false } 以允许 preventDefault
    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        container.addEventListener('wheel', handleWheel, { passive: false });
        return () => container.removeEventListener('wheel', handleWheel);
    }, [handleWheel]);

    // 更新光标样式
    const updateCursorStyle = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        if (activeTool === ToolType.BRUSH) {
            canvas.style.cursor = 'crosshair';
        } else if (activeTool === ToolType.SELECT) {
            canvas.style.cursor = 'default';
        } else if (activeTool === ToolType.TEXT) {
            canvas.style.cursor = 'text';
        } else if (activeTool === ToolType.ERASER) {
            canvas.style.cursor = 'cell';
        } else {
            canvas.style.cursor = 'default';
        }
    };

    // 绘制完成后保存历史并关联到图层
    useEffect(() => {
        const canvas = fabricCanvasRef.current;
        if (!canvas) return;

        const handlePathCreated = (e: any) => {
            console.log('Path created, saving history');

            // 获取新创建的对象
            const newObject = e.path;

            // 使用 ref 获取最新的 activeLayerId,避免闭包问题
            const currentActiveLayerId = activeLayerIdRef.current;
            const currentLayers = layersRef.current;

            console.log('Current active layer ID:', currentActiveLayerId);

            // 如果有活动图层,将对象关联到该图层
            if (currentActiveLayerId) {
                const activeLayer = currentLayers.find(l => l.id === currentActiveLayerId);
                if (activeLayer) {
                    // 为对象添加自定义 layerId 属性
                    (newObject as any).layerId = currentActiveLayerId;

                    // 应用图层的混合模式和不透明度
                    newObject.set({
                        globalCompositeOperation: activeLayer.blendMode || 'source-over',
                        opacity: activeLayer.opacity
                    });

                    console.log('Object associated with layer:', currentActiveLayerId, {
                        blendMode: activeLayer.blendMode,
                        opacity: activeLayer.opacity
                    });
                }
            } else {
                console.warn('No active layer selected!');
            }

            canvas.renderAll();
            saveHistory();
        };

        const handleMouseDown = (e: any) => {
            if (activeTool === ToolType.TEXT && e.target === null) {
                // 文字工具:在点击位置添加文本
                const pointer = canvas.getPointer(e.e);

                // 动态导入 IText 类
                import('fabric').then(({ IText }) => {
                    const text = new IText('点击输入文字', {
                        left: pointer.x,
                        top: pointer.y,
                        fill: brushConfig.color,
                        fontSize: 24,
                        fontFamily: 'Arial, sans-serif'
                    });

                    // 关联到当前活动图层
                    const currentActiveLayerId = activeLayerIdRef.current;
                    if (currentActiveLayerId) {
                        (text as any).layerId = currentActiveLayerId;
                    }

                    canvas.add(text);
                    canvas.setActiveObject(text);
                    text.enterEditing();
                    text.selectAll();
                    canvas.renderAll();

                    console.log('Text added at', pointer);
                });
            }
        };

        canvas.on('path:created', handlePathCreated);
        canvas.on('mouse:down', handleMouseDown);

        return () => {
            canvas.off('path:created', handlePathCreated);
            canvas.off('mouse:down', handleMouseDown);
        };
    }, [saveHistory, activeTool, brushConfig.color]);

    // 导出画布为图片 (供 AI 识别)
    const exportCanvasImage = () => {
        const canvas = fabricCanvasRef.current;
        if (!canvas) return null;

        return canvas.toDataURL({
            format: 'png',
            multiplier: 1,
        });
    };

    // 将导出函数暴露给外部
    useEffect(() => {
        if (fabricCanvasRef.current) {
            (window as any).exportCanvasImage = exportCanvasImage;
        }
    }, []);

    return (
        <div
            ref={containerRef}
            className="w-full h-full overflow-auto bg-gray-300 flex items-center justify-center p-8"

        >
            <div
                style={{
                    transform: `scale(${zoom})`,
                    transformOrigin: 'center',
                    transition: 'transform 0.1s ease-out',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.15)'
                }}
            >
                <canvas ref={canvasRef} />
            </div>

            {/* 缩放指示器 */}
            <div className="fixed bottom-4 right-96 bg-gray-800 text-white px-3 py-1 rounded-lg text-sm">
                缩放: {Math.round(zoom * 100)}%
            </div>
        </div>
    );
};

// 辅助函数: 将 hex 颜色转换为 rgba
function hexToRgba(hex: string, alpha: number): string {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export default InfiniteCanvas;
