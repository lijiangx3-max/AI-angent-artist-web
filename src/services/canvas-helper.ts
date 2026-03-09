import { Canvas, Image as FabricImage, Path, IText } from 'fabric';
import { Layer, LayerType } from '../types/canvas';

/**
 * 画布辅助工具库
 * 提供画布操作的通用方法
 */

/**
 * 获取 Fabric Canvas 实例
 */
export function getFabricCanvas(): Canvas | null {
    return (window as any).fabricCanvas || null;
}

/**
 * 添加图片到画布
 * @param imageUrl 图片 URL 或 base64
 * @param options 图片选项
 * @returns 创建的 Fabric Image 对象
 */
export async function addImageToCanvas(
    imageUrl: string,
    options: {
        left?: number;
        top?: number;
        scaleX?: number;
        scaleY?: number;
    } = {}
): Promise<FabricImage | null> {
    const canvas = getFabricCanvas();
    if (!canvas) {
        console.error('Canvas not initialized');
        return null;
    }

    // data URL 不需要 crossOrigin 设置
    const isDataUrl = imageUrl.startsWith('data:');

    return new Promise((resolve, reject) => {
        FabricImage.fromURL(imageUrl, isDataUrl ? undefined : {
            crossOrigin: 'anonymous' as const
        }).then((img) => {
            img.set({
                left: options.left ?? 100,
                top: options.top ?? 100,
                scaleX: options.scaleX ?? 1,
                scaleY: options.scaleY ?? 1,
            });

            canvas.add(img);
            canvas.renderAll();
            console.log('Image added to canvas successfully');
            resolve(img);
        }).catch((error) => {
            console.error('Failed to load image:', error);
            reject(error);
        });
    });
}

/**
 * 在画布上绘制路径
 * @param pathData 路径点数据
 * @param options 路径选项
 * @returns 创建的 Path 对象
 */
export function drawPathOnCanvas(
    pathData: { x: number; y: number; pressure?: number }[],
    options: {
        color?: string;
        strokeWidth?: number;
        opacity?: number;
    } = {}
): Path | null {
    const canvas = getFabricCanvas();
    if (!canvas) {
        console.error('Canvas not initialized');
        return null;
    }

    if (pathData.length === 0) {
        console.warn('Empty path data');
        return null;
    }

    // 将路径点转换为 SVG path 字符串
    const pathString = pathData.reduce((acc, point, index) => {
        const command = index === 0 ? 'M' : 'L';
        return `${acc} ${command} ${point.x} ${point.y}`;
    }, '');

    const path = new Path(pathString, {
        stroke: options.color ?? '#000000',
        strokeWidth: options.strokeWidth ?? 2,
        fill: '',
        opacity: options.opacity ?? 1,
        strokeLineCap: 'round',
        strokeLineJoin: 'round',
    });

    canvas.add(path);
    canvas.renderAll();

    return path;
}

/**
 * 添加文字到画布
 * @param text 文字内容
 * @param options 文字选项
 * @returns 创建的 IText 对象
 */
export function addTextToCanvas(
    text: string,
    options: {
        left?: number;
        top?: number;
        fontSize?: number;
        fontFamily?: string;
        fontWeight?: string;
        fill?: string;
        stroke?: { color: string; width: number };
        shadow?: { color: string; blur: number; offsetX: number; offsetY: number };
    } = {}
): IText | null {
    const canvas = getFabricCanvas();
    if (!canvas) {
        console.error('Canvas not initialized');
        return null;
    }

    const textObject = new IText(text, {
        left: options.left ?? 100,
        top: options.top ?? 100,
        fontSize: options.fontSize ?? 24,
        fontFamily: options.fontFamily ?? 'Arial, sans-serif',
        fontWeight: options.fontWeight ?? 'normal',
        fill: options.fill ?? '#000000',
    });

    // 添加描边
    if (options.stroke) {
        textObject.set({
            stroke: options.stroke.color,
            strokeWidth: options.stroke.width,
        });
    }

    // 添加阴影
    if (options.shadow) {
        textObject.set({
            shadow: {
                color: options.shadow.color,
                blur: options.shadow.blur,
                offsetX: options.shadow.offsetX,
                offsetY: options.shadow.offsetY,
            } as any,
        });
    }

    canvas.add(textObject);
    canvas.renderAll();

    return textObject;
}

/**
 * 变换画布对象
 * @param objectId 对象 ID (通过 Fabric 对象的自定义属性存储)
 * @param operation 操作类型
 * @param value 操作值
 */
export function transformCanvasObject(
    fabricObject: fabric.Object,
    operation: 'scale' | 'rotate' | 'translate',
    value: number | { x: number; y: number }
): boolean {
    const canvas = getFabricCanvas();
    if (!canvas || !fabricObject) {
        console.error('Canvas or object not found');
        return false;
    }

    try {
        switch (operation) {
            case 'scale':
                if (typeof value === 'number') {
                    fabricObject.scale(value);
                }
                break;
            case 'rotate':
                if (typeof value === 'number') {
                    fabricObject.rotate(value);
                }
                break;
            case 'translate':
                if (typeof value === 'object') {
                    fabricObject.set({
                        left: (fabricObject.left ?? 0) + value.x,
                        top: (fabricObject.top ?? 0) + value.y,
                    });
                }
                break;
        }

        fabricObject.setCoords();
        canvas.renderAll();
        return true;
    } catch (error) {
        console.error('Failed to transform object:', error);
        return false;
    }
}

/**
 * 创建占位图片 (用于测试)
 * @param width 宽度
 * @param height 高度
 * @param color 颜色
 * @returns base64 图片
 */
export function createPlaceholderImage(
    width: number = 400,
    height: number = 300,
    color: string = '#E5E7EB'
): string {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    if (ctx) {
        // 背景色
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, width, height);

        // 添加文字
        ctx.fillStyle = '#9CA3AF';
        ctx.font = '20px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${width} × ${height}`, width / 2, height / 2);
    }

    return canvas.toDataURL('image/png');
}
