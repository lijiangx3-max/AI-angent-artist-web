import { create } from 'zustand';
import { CanvasState, Layer, ToolType, BrushConfig, BRUSH_PRESETS, BrushType, AIStatus } from '../types/canvas';
import { ChatMessage } from '../types/ai-protocol';

// 支持的对话模型
export type ChatModel = 'gemini' | 'zhipu';
// 支持的图像生成模型
export type ImageGenModel = 'gemini' | 'zhipu';
// 工作区 Tab
export type WorkspaceTab = 'drawing' | 'generation';

// 历史生成图记录
export interface GeneratedImageRecord {
    id: string;
    url: string;       // base64 data URL
    prompt: string;
    model: ImageGenModel;
    createdAt: number;
}

interface CanvasStore extends CanvasState {
    // 图层操作
    addLayer: (layer: Layer) => void;
    removeLayer: (layerId: string) => void;
    updateLayer: (layerId: string, updates: Partial<Layer>) => void;
    setActiveLayer: (layerId: string | null) => void;
    reorderLayers: (startIndex: number, endIndex: number) => void;

    // 工具操作
    setActiveTool: (tool: ToolType) => void;
    setBrushConfig: (config: Partial<BrushConfig>) => void;
    setBrushPreset: (type: BrushType) => void;

    // 视口操作
    setZoom: (zoom: number) => void;
    setPan: (panX: number, panY: number) => void;

    // AI 状态
    setAIStatus: (status: Partial<AIStatus>) => void;

    // 对话历史
    chatHistory: ChatMessage[];
    addChatMessage: (message: ChatMessage) => void;
    clearChatHistory: () => void;

    // 模型选择（混合调度）
    chatModel: ChatModel;
    imageGenModel: ImageGenModel;
    setChatModel: (model: ChatModel) => void;
    setImageGenModel: (model: ImageGenModel) => void;

    // 工作区 Tab
    activeWorkspace: WorkspaceTab;
    setActiveWorkspace: (tab: WorkspaceTab) => void;

    // 画布快照（从绘图界面传入生图界面）
    canvasSnapshot: string | null;
    setCanvasSnapshot: (snapshot: string | null) => void;

    // AI 生图历史
    generatedImages: GeneratedImageRecord[];
    addGeneratedImage: (record: GeneratedImageRecord) => void;
    clearGeneratedImages: () => void;

    // 历史记录 (撤销/重做)
    history: CanvasState[];
    historyIndex: number;
    saveHistory: () => void;
    undo: () => void;
    redo: () => void;
    canUndo: () => boolean;
    canRedo: () => boolean;
}

export const useCanvasStore = create<CanvasStore>((set, get) => ({
    // 初始状态
    layers: [],
    activeLayerId: null,
    activeTool: ToolType.BRUSH,
    brushConfig: BRUSH_PRESETS[BrushType.PENCIL],
    viewport: {
        zoom: 1,
        panX: 0,
        panY: 0
    },
    aiStatus: {
        isWorking: false
    },
    chatHistory: [],

    // 模型选择默认值
    chatModel: 'gemini' as ChatModel,
    imageGenModel: 'gemini' as ImageGenModel,

    // 工作区默认为绘图界面
    activeWorkspace: 'drawing' as WorkspaceTab,

    // 画布快照默认为空
    canvasSnapshot: null,

    // 生图历史默认为空
    generatedImages: [],

    history: [],
    historyIndex: -1,

    // 图层操作
    addLayer: (layer) => set((state) => ({
        layers: [...state.layers, layer],
        activeLayerId: layer.id
    })),

    removeLayer: (layerId) => set((state) => ({
        layers: state.layers.filter(l => l.id !== layerId),
        activeLayerId: state.activeLayerId === layerId ? null : state.activeLayerId
    })),

    updateLayer: (layerId, updates) => set((state) => {
        const updatedLayers = state.layers.map(l => {
            if (l.id === layerId) {
                const updatedLayer = {
                    ...l,
                    ...updates,
                    metadata: {
                        createdAt: l.metadata?.createdAt || Date.now(),
                        ...l.metadata,
                        updatedAt: Date.now()
                    }
                };

                // 如果图层有关联的 Fabric.js 对象,同步更新属性
                if (l.fabricObject) {
                    // 更新混合模式
                    if (updates.blendMode !== undefined) {
                        l.fabricObject.set('globalCompositeOperation', updates.blendMode);
                    }

                    // 更新不透明度
                    if (updates.opacity !== undefined) {
                        l.fabricObject.set('opacity', updates.opacity);
                    }

                    // 触发画布重绘
                    const fabricCanvas = (window as any).fabricCanvas;
                    if (fabricCanvas) {
                        fabricCanvas.renderAll();
                    }
                }

                return updatedLayer;
            }
            return l;
        });

        return { layers: updatedLayers };
    }),

    setActiveLayer: (layerId) => set({ activeLayerId: layerId }),

    reorderLayers: (startIndex, endIndex) => set((state) => {
        const newLayers = [...state.layers];
        const [removed] = newLayers.splice(startIndex, 1);
        newLayers.splice(endIndex, 0, removed);
        return { layers: newLayers };
    }),

    // 工具操作
    setActiveTool: (tool) => set({ activeTool: tool }),

    setBrushConfig: (config) => set((state) => ({
        brushConfig: { ...state.brushConfig, ...config }
    })),

    setBrushPreset: (type) => set({
        brushConfig: BRUSH_PRESETS[type]
    }),

    // 视口操作
    setZoom: (zoom) => set((state) => ({
        viewport: { ...state.viewport, zoom }
    })),

    setPan: (panX, panY) => set((state) => ({
        viewport: { ...state.viewport, panX, panY }
    })),

    // AI 状态
    setAIStatus: (status) => set((state) => ({
        aiStatus: { ...state.aiStatus, ...status }
    })),

    // 对话历史
    addChatMessage: (message) => set((state) => ({
        chatHistory: [...state.chatHistory, message]
    })),

    clearChatHistory: () => set({ chatHistory: [] }),

    // 模型选择
    setChatModel: (model) => set({ chatModel: model }),
    setImageGenModel: (model) => set({ imageGenModel: model }),

    // 工作区切换
    setActiveWorkspace: (tab) => set({ activeWorkspace: tab }),

    // 画布快照
    setCanvasSnapshot: (snapshot) => set({ canvasSnapshot: snapshot }),

    // 生图历史
    addGeneratedImage: (record) => set((state) => ({
        generatedImages: [record, ...state.generatedImages]
    })),
    clearGeneratedImages: () => set({ generatedImages: [] }),

    // 历史记录
    saveHistory: () => set((state) => {
        const currentState: CanvasState = {
            layers: state.layers,
            activeLayerId: state.activeLayerId,
            activeTool: state.activeTool,
            brushConfig: state.brushConfig,
            viewport: state.viewport,
            aiStatus: state.aiStatus
        };

        const newHistory = state.history.slice(0, state.historyIndex + 1);
        newHistory.push(currentState);

        // 限制历史记录数量
        const maxHistory = 50;
        if (newHistory.length > maxHistory) {
            newHistory.shift();
        }

        return {
            history: newHistory,
            historyIndex: newHistory.length - 1
        };
    }),

    undo: () => set((state) => {
        if (state.historyIndex > 0) {
            const previousState = state.history[state.historyIndex - 1];
            return {
                ...previousState,
                historyIndex: state.historyIndex - 1
            };
        }
        return state;
    }),

    redo: () => set((state) => {
        if (state.historyIndex < state.history.length - 1) {
            const nextState = state.history[state.historyIndex + 1];
            return {
                ...nextState,
                historyIndex: state.historyIndex + 1
            };
        }
        return state;
    }),

    canUndo: () => get().historyIndex > 0,
    canRedo: () => get().historyIndex < get().history.length - 1
}));
