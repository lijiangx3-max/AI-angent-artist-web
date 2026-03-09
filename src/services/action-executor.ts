import {
    AIAction,
    AIActionType,
    GenerateImageAction,
    AIPaintAction,
    TextEngineAction,
    TransformLayerAction,
    EditAreaAction,
    SegmentObjectAction,
} from '../types/ai-protocol';
import { LayerType } from '../types/canvas';
import { useCanvasStore } from '../store/canvasStore';
import {
    addImageToCanvas,
    drawPathOnCanvas,
    addTextToCanvas,
    transformCanvasObject,
    createPlaceholderImage,
} from './canvas-helper';

/**
 * AI 动作执行器
 * 负责解析和执行 AI 返回的动作指令
 */

/**
 * 执行单个 AI 动作
 * @param action AI 动作
 * @param onProgress 进度回调
 */
export async function executeAction(
    action: AIAction,
    onProgress?: (progress: number, message: string) => void
): Promise<boolean> {
    console.log('Executing AI action:', action);

    try {
        switch (action.type) {
            case AIActionType.GENERATE_IMAGE:
                return await executeGenerateImage(action as GenerateImageAction, onProgress);
            case AIActionType.AI_PAINT:
                return await executeAIPaint(action as AIPaintAction, onProgress);
            case AIActionType.TEXT_ENGINE:
                return await executeTextEngine(action as TextEngineAction, onProgress);
            case AIActionType.TRANSFORM_LAYER:
                return await executeTransformLayer(action as TransformLayerAction, onProgress);
            case AIActionType.EDIT_AREA:
                return await executeEditArea(action as EditAreaAction, onProgress);
            case AIActionType.SEGMENT_OBJECT:
                return await executeSegmentObject(action as SegmentObjectAction, onProgress);
            default:
                console.warn('Unknown action type:', action.type);
                return false;
        }
    } catch (error) {
        console.error('Failed to execute action:', error);
        return false;
    }
}

/**
 * 批量执行 AI 动作
 * @param actions AI 动作数组
 * @param onProgress 进度回调
 */
export async function executeActions(
    actions: AIAction[],
    onProgress?: (progress: number, message: string) => void
): Promise<void> {
    if (actions.length === 0) {
        console.log('No actions to execute');
        return;
    }

    console.log(`Executing ${actions.length} AI actions...`);

    for (let i = 0; i < actions.length; i++) {
        const action = actions[i];
        const progress = ((i + 1) / actions.length) * 100;

        onProgress?.(progress, `执行动作 ${i + 1}/${actions.length}: ${action.type}`);

        await executeAction(action, onProgress);

        // 添加延迟,使动画更流畅
        await new Promise(resolve => setTimeout(resolve, 300));
    }

    onProgress?.(100, '所有动作执行完成');
}

/**
 * 执行图像生成动作
 */
async function executeGenerateImage(
    action: GenerateImageAction,
    onProgress?: (progress: number, message: string) => void
): Promise<boolean> {
    const { prompt, width = 512, height = 512 } = action.params;

    try {
        const { imageGenerationService } = await import('./image-generation-service');

        if (!imageGenerationService.isConfigured()) {
            console.warn('Google AI API 未配置，使用占位图');
            onProgress?.(20, '使用占位图...');
            return await addPlaceholderToCanvas(prompt, width, height, onProgress);
        }

        // 使用 Gemini 生成图像
        onProgress?.(20, '正在通过 Gemini 生成图像...');
        const imageDataUrl = await imageGenerationService.generateImage(prompt, { width, height });

        onProgress?.(80, '正在添加到画布...');
        const fabricImage = await addImageToCanvas(imageDataUrl, {
            left: 100,
            top: 100,
        });

        if (!fabricImage) {
            return false;
        }

        const store = useCanvasStore.getState();
        store.addLayer({
            id: `layer-ai-${Date.now()}`,
            type: LayerType.AI_GENERATED,
            name: `AI 生成 - ${prompt.substring(0, 20)}`,
            visible: true,
            locked: false,
            opacity: 1,
            blendMode: 'normal',
            fabricObject: fabricImage,
            metadata: {
                aiPrompt: prompt,
                createdAt: Date.now(),
                updatedAt: Date.now(),
            },
        });
        store.saveHistory();

        onProgress?.(100, '图像生成完成');
        return true;
    } catch (error) {
        console.error('图像生成失败，使用占位图代替:', error);
        onProgress?.(50, '远程生成失败，使用占位图...');
        return await addPlaceholderToCanvas(prompt, width, height, onProgress);
    }
}

/**
 * 添加占位图到画布
 */
async function addPlaceholderToCanvas(
    prompt: string,
    width: number,
    height: number,
    onProgress?: (progress: number, message: string) => void
): Promise<boolean> {
    try {
        const placeholderImage = createPlaceholderImage(width, height, '#A78BFA');
        onProgress?.(60, '正在添加占位图...');
        const fabricImage = await addImageToCanvas(placeholderImage, {
            left: 100,
            top: 100,
        });

        if (!fabricImage) {
            return false;
        }

        const store = useCanvasStore.getState();
        store.addLayer({
            id: `layer-ai-${Date.now()}`,
            type: LayerType.AI_GENERATED,
            name: `占位图 - ${prompt.substring(0, 20)}`,
            visible: true,
            locked: false,
            opacity: 1,
            blendMode: 'normal',
            fabricObject: fabricImage,
            metadata: {
                aiPrompt: prompt,
                createdAt: Date.now(),
                updatedAt: Date.now(),
            },
        });
        store.saveHistory();
        onProgress?.(100, '占位图添加完成');
        return true;
    } catch (fallbackError) {
        console.error('占位图回退也失败:', fallbackError);
        onProgress?.(0, '图像生成失败');
        return false;
    }
}

/**
 * 执行 AI 绘画动作
 */
async function executeAIPaint(
    action: AIPaintAction,
    onProgress?: (progress: number, message: string) => void
): Promise<boolean> {
    const { targetLayerId, brushType, colorHex, pathData } = action.params;

    onProgress?.(30, '正在绘制路径...');

    // 绘制路径
    const path = drawPathOnCanvas(pathData, {
        color: colorHex,
        strokeWidth: brushType === 'pencil' ? 2 : brushType === 'pen' ? 4 : 8,
        opacity: brushType === 'marker' ? 0.7 : 1,
    });

    if (!path) {
        return false;
    }

    onProgress?.(70, '正在更新图层...');

    // 更新目标图层或创建新图层
    const store = useCanvasStore.getState();
    let targetLayer = store.layers.find(l => l.id === targetLayerId);

    if (!targetLayer) {
        // 创建新图层
        targetLayer = {
            id: `layer-ai-paint-${Date.now()}`,
            type: LayerType.AI_GENERATED,
            name: 'AI 绘画',
            visible: true,
            locked: false,
            opacity: 1,
            blendMode: 'normal',
            fabricObject: path,
            metadata: {
                createdAt: Date.now(),
                updatedAt: Date.now(),
            },
        };
        store.addLayer(targetLayer);
    } else {
        // 更新现有图层
        store.updateLayer(targetLayerId, {
            fabricObject: path,
        });
    }

    store.saveHistory();

    onProgress?.(100, 'AI 绘画完成');
    return true;
}

/**
 * 执行文字引擎动作
 */
async function executeTextEngine(
    action: TextEngineAction,
    onProgress?: (progress: number, message: string) => void
): Promise<boolean> {
    const { content, fontStyle, position, effects } = action.params;

    onProgress?.(30, '正在添加文字...');

    // 添加文字到画布
    const textObject = addTextToCanvas(content, {
        left: position.x,
        top: position.y,
        fontSize: fontStyle.size,
        fontFamily: fontStyle.family,
        fontWeight: fontStyle.weight,
        fill: fontStyle.color,
        stroke: effects?.stroke,
        shadow: effects?.shadow,
    });

    if (!textObject) {
        return false;
    }

    onProgress?.(70, '正在创建图层...');

    // 创建文字图层
    const store = useCanvasStore.getState();
    const newLayer = {
        id: `layer-text-${Date.now()}`,
        type: LayerType.TEXT,
        name: `文字 - ${content.substring(0, 10)}`,
        visible: true,
        locked: false,
        opacity: 1,
        blendMode: 'normal',
        fabricObject: textObject,
        metadata: {
            createdAt: Date.now(),
            updatedAt: Date.now(),
        },
    };

    store.addLayer(newLayer);
    store.saveHistory();

    onProgress?.(100, '文字添加完成');
    return true;
}

/**
 * 执行图层变换动作
 */
async function executeTransformLayer(
    action: TransformLayerAction,
    onProgress?: (progress: number, message: string) => void
): Promise<boolean> {
    const { layerId, operation, value } = action.params;

    onProgress?.(30, `正在${operation === 'scale' ? '缩放' : operation === 'rotate' ? '旋转' : '移动'}图层...`);

    // 查找图层
    const store = useCanvasStore.getState();
    const layer = store.layers.find(l => l.id === layerId);

    if (!layer || !layer.fabricObject) {
        console.error('Layer or fabric object not found:', layerId);
        return false;
    }

    onProgress?.(60, '正在应用变换...');

    // 执行变换
    const success = transformCanvasObject(layer.fabricObject, operation, value);

    if (success) {
        store.updateLayer(layerId, {
            metadata: {
                createdAt: layer.metadata?.createdAt ?? Date.now(),
                updatedAt: Date.now(),
            },
        });
        store.saveHistory();
    }

    onProgress?.(100, '图层变换完成');
    return success;
}

/**
 * 执行编辑区域动作 (占位实现)
 */
async function executeEditArea(
    action: EditAreaAction,
    onProgress?: (progress: number, message: string) => void
): Promise<boolean> {
    console.log('EDIT_AREA action (placeholder):', action);
    onProgress?.(50, '编辑区域功能开发中...');

    // TODO: 实现图像修复功能
    // 1. 获取蒙版区域
    // 2. 调用图像修复 API (如 LaMa)
    // 3. 将修复后的图像应用到画布

    await new Promise(resolve => setTimeout(resolve, 1000));
    onProgress?.(100, '编辑区域功能待实现');
    return true;
}

/**
 * 执行对象分割动作 (占位实现)
 */
async function executeSegmentObject(
    action: SegmentObjectAction,
    onProgress?: (progress: number, message: string) => void
): Promise<boolean> {
    console.log('SEGMENT_OBJECT action (placeholder):', action);
    onProgress?.(50, '对象分割功能开发中...');

    // TODO: 实现对象分割功能
    // 1. 获取点击坐标
    // 2. 调用 SAM (Segment Anything Model)
    // 3. 将分割结果创建为新图层

    await new Promise(resolve => setTimeout(resolve, 1000));
    onProgress?.(100, '对象分割功能待实现');
    return true;
}
