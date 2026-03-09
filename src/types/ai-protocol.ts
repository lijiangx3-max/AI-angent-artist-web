/**
 * AI 模型类型
 */
export enum AIModelType {
    GEMINI = 'gemini',
}

/**
 * AI 交互协议 - 响应格式
 */
export interface AIResponse {
    thought: string;      // AI 的审美分析和思考过程
    message: string;      // 与艺术家的对话内容
    actions: AIAction[];  // 结构化操作指令列表
}

/**
 * AI 动作类型
 */
export enum AIActionType {
    GENERATE_IMAGE = 'generate_image',
    AI_PAINT = 'ai_paint',
    EDIT_AREA = 'edit_area',
    SEGMENT_OBJECT = 'segment_object',
    TRANSFORM_LAYER = 'transform_layer',
    TEXT_ENGINE = 'text_engine'
}

/**
 * AI 动作基础接口
 */
export interface AIAction {
    type: AIActionType;
    params: Record<string, any>;
}

/**
 * 生成图像动作
 */
export interface GenerateImageAction extends AIAction {
    type: AIActionType.GENERATE_IMAGE;
    params: {
        prompt: string;
        styleMatchLayerId?: string;
        width?: number;
        height?: number;
    };
}

/**
 * AI 绘画动作
 */
export interface AIPaintAction extends AIAction {
    type: AIActionType.AI_PAINT;
    params: {
        targetLayerId: string;
        brushType: 'pencil' | 'pen' | 'marker';
        colorHex: string;
        pathData: PathPoint[];
    };
}

/**
 * 路径点
 */
export interface PathPoint {
    x: number;
    y: number;
    pressure?: number;
}

/**
 * 编辑区域动作
 */
export interface EditAreaAction extends AIAction {
    type: AIActionType.EDIT_AREA;
    params: {
        maskCoordinates: number[][];
        instruction: string;
        targetLayerId: string;
    };
}

/**
 * 分割对象动作
 */
export interface SegmentObjectAction extends AIAction {
    type: AIActionType.SEGMENT_OBJECT;
    params: {
        coordinates: { x: number; y: number };
        targetLayerId: string;
        createNewLayer?: boolean;
    };
}

/**
 * 变换图层动作
 */
export interface TransformLayerAction extends AIAction {
    type: AIActionType.TRANSFORM_LAYER;
    params: {
        layerId: string;
        operation: 'scale' | 'rotate' | 'translate';
        value: number | { x: number; y: number };
    };
}

/**
 * 文字引擎动作
 */
export interface TextEngineAction extends AIAction {
    type: AIActionType.TEXT_ENGINE;
    params: {
        content: string;
        fontStyle: {
            family: string;
            size: number;
            weight: string;
            color: string;
        };
        position: { x: number; y: number };
        effects?: {
            stroke?: { color: string; width: number };
            shadow?: { color: string; blur: number; offsetX: number; offsetY: number };
            gradient?: { colors: string[]; angle: number };
        };
    };
}

/**
 * 用户消息
 */
export interface UserMessage {
    role: 'user';
    content: string;
    timestamp: number;
    canvasSnapshot?: string;
}

/**
 * AI 消息
 */
export interface AIMessage {
    role: 'ai';
    content: AIResponse;
    timestamp: number;
}

/**
 * 对话历史
 */
export type ChatMessage = UserMessage | AIMessage;
