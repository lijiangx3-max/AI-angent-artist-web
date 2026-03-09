import { useState, useCallback } from 'react';
import { AIAction } from '../types/ai-protocol';
import { executeActions } from '../services/action-executor';
import { useCanvasStore } from '../store/canvasStore';

/**
 * AI 动作执行器 Hook
 * 封装动作执行逻辑,方便组件调用
 */
export function useAIActionExecutor() {
    const [isExecuting, setIsExecuting] = useState(false);
    const [executionProgress, setExecutionProgress] = useState(0);
    const [executionMessage, setExecutionMessage] = useState('');
    const { setAIStatus } = useCanvasStore();

    /**
     * 执行 AI 动作数组
     */
    const execute = useCallback(async (actions: AIAction[]) => {
        if (actions.length === 0) {
            console.log('No actions to execute');
            return;
        }

        setIsExecuting(true);
        setExecutionProgress(0);
        setExecutionMessage('开始执行 AI 动作...');

        // 更新 AI 状态
        setAIStatus({
            isWorking: true,
            currentTask: '执行 AI 动作',
            progress: 0,
        });

        try {
            await executeActions(actions, (progress, message) => {
                setExecutionProgress(progress);
                setExecutionMessage(message);
                setAIStatus({
                    isWorking: true,
                    currentTask: message,
                    progress,
                });
            });

            console.log('All actions executed successfully');
        } catch (error) {
            console.error('Failed to execute actions:', error);
            setExecutionMessage('执行失败');
        } finally {
            setIsExecuting(false);
            setExecutionProgress(100);

            // 延迟重置状态
            setTimeout(() => {
                setAIStatus({
                    isWorking: false,
                });
            }, 1000);
        }
    }, [setAIStatus]);

    return {
        execute,
        isExecuting,
        executionProgress,
        executionMessage,
    };
}
