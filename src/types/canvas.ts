/**
 * 画笔类型枚举
 */
export enum BrushType {
    PENCIL = 'pencil',    // 铅笔
    PEN = 'pen',          // 钢笔
    MARKER = 'marker'     // 马克笔
}

/**
 * 画笔配置
 */
export interface BrushConfig {
    type: BrushType;
    size: number;          // 笔刷大小 (px)
    opacity: number;       // 不透明度 (0-1)
    color: string;         // 颜色 (hex)
}

/**
 * 画笔预设
 */
export const BRUSH_PRESETS: Record<BrushType, BrushConfig> = {
    [BrushType.PENCIL]: {
        type: BrushType.PENCIL,
        size: 5,
        opacity: 1.0,
        color: '#4A4A4A'  // 深灰色
    },
    [BrushType.PEN]: {
        type: BrushType.PEN,
        size: 8,
        opacity: 1.0,
        color: '#2563EB'  // 蓝色
    },
    [BrushType.MARKER]: {
        type: BrushType.MARKER,
        size: 15,
        opacity: 0.7,
        color: '#FBBF24'  // 黄色
    }
};

/**
 * 图层类型
 */
export enum LayerType {
    MANUAL = 'manual',        // 手绘层
    AI_GENERATED = 'ai_generated',  // AI 生成层
    TEXT = 'text',            // 文字层
    IMAGE = 'image'           // 素材层
}

/**
 * 混合模式枚举 (对应 Canvas globalCompositeOperation)
 */
export enum BlendMode {
    NORMAL = 'source-over',           // 正常
    MULTIPLY = 'multiply',            // 正片叠底
    SCREEN = 'screen',                // 滤色
    OVERLAY = 'overlay',              // 叠加
    DARKEN = 'darken',                // 变暗
    LIGHTEN = 'lighten',              // 变亮
    COLOR_DODGE = 'color-dodge',      // 颜色减淡
    COLOR_BURN = 'color-burn',        // 颜色加深
    HARD_LIGHT = 'hard-light',        // 强光
    SOFT_LIGHT = 'soft-light',        // 柔光
    DIFFERENCE = 'difference',        // 差值
    EXCLUSION = 'exclusion',          // 排除
}

/**
 * 混合模式显示名称
 */
export const BLEND_MODE_NAMES: Record<BlendMode, string> = {
    [BlendMode.NORMAL]: '正常',
    [BlendMode.MULTIPLY]: '正片叠底',
    [BlendMode.SCREEN]: '滤色',
    [BlendMode.OVERLAY]: '叠加',
    [BlendMode.DARKEN]: '变暗',
    [BlendMode.LIGHTEN]: '变亮',
    [BlendMode.COLOR_DODGE]: '颜色减淡',
    [BlendMode.COLOR_BURN]: '颜色加深',
    [BlendMode.HARD_LIGHT]: '强光',
    [BlendMode.SOFT_LIGHT]: '柔光',
    [BlendMode.DIFFERENCE]: '差值',
    [BlendMode.EXCLUSION]: '排除',
};

/**
 * 混合模式分组
 */
export const BLEND_MODE_GROUPS = {
    basic: {
        label: '基础',
        modes: [BlendMode.NORMAL]
    },
    darken: {
        label: '变暗',
        modes: [BlendMode.MULTIPLY, BlendMode.DARKEN, BlendMode.COLOR_BURN]
    },
    lighten: {
        label: '变亮',
        modes: [BlendMode.SCREEN, BlendMode.LIGHTEN, BlendMode.COLOR_DODGE]
    },
    contrast: {
        label: '对比',
        modes: [BlendMode.OVERLAY, BlendMode.HARD_LIGHT, BlendMode.SOFT_LIGHT]
    },
    difference: {
        label: '差异',
        modes: [BlendMode.DIFFERENCE, BlendMode.EXCLUSION]
    }
};

/**
 * 图层接口
 */
export interface Layer {
    id: string;
    type: LayerType;
    name: string;
    visible: boolean;
    locked: boolean;
    opacity: number;
    blendMode: string;
    fabricObject?: fabric.Object;  // Fabric.js 对象引用
    metadata?: {
        aiPrompt?: string;      // AI 生成时的提示词
        styleReference?: string; // 风格参考图层 ID
        createdAt: number;
        updatedAt: number;
    };
}

/**
 * 工具类型
 */
export enum ToolType {
    BRUSH = 'brush',
    TEXT = 'text',
    SELECT = 'select',
    TRANSFORM = 'transform',
    ERASER = 'eraser'
}

/**
 * 画板状态
 */
export interface CanvasState {
    layers: Layer[];
    activeLayerId: string | null;
    activeTool: ToolType;
    brushConfig: BrushConfig;
    viewport: {
        zoom: number;
        panX: number;
        panY: number;
    };
    aiStatus: AIStatus;
}

/**
 * AI 工作状态
 */
export interface AIStatus {
    isWorking: boolean;
    currentTask?: string;  // 当前任务描述
    progress?: number;     // 进度 (0-100)
    targetLayerId?: string; // 目标图层 ID
}

/**
 * 历史记录项
 */
export interface HistoryEntry {
    id: string;
    timestamp: number;
    description: string;
    canvasState: CanvasState;
}
