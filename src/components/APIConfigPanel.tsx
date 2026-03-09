import { useState } from 'react';
import { loadAPIConfig, saveAPIConfig, validateAPIConfig, APIConfig } from '../utils/api-config';
import { Settings, Eye, EyeOff, Save, Check, AlertCircle } from 'lucide-react';

interface APIConfigPanelProps {
    onClose: () => void;
}

const APIConfigPanel = ({ onClose }: APIConfigPanelProps) => {
    const [config, setConfig] = useState<APIConfig>(loadAPIConfig());
    const [showKey, setShowKey] = useState(false);
    const [saved, setSaved] = useState(false);
    const validation = validateAPIConfig(config);

    const handleSave = () => {
        saveAPIConfig(config);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl shadow-xl w-[400px] max-h-[80vh] overflow-auto">
                <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Settings className="w-5 h-5 text-gray-600" />
                        <h2 className="font-semibold text-gray-800">API 配置</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        ✕
                    </button>
                </div>

                <div className="p-5 space-y-4">
                    {/* Google AI API Key */}
                    <div>
                        <label className="text-sm font-medium text-gray-700 mb-1.5 block">
                            Google AI API Key
                        </label>
                        <div className="relative">
                            <input
                                type={showKey ? 'text' : 'password'}
                                value={config.googleAIKey}
                                onChange={(e) => setConfig({ ...config, googleAIKey: e.target.value })}
                                placeholder="AIzaSy..."
                                className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm pr-10 focus:outline-none focus:ring-2 focus:ring-purple-300"
                            />
                            <button
                                onClick={() => setShowKey(!showKey)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                            >
                                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                            用于 Gemini 对话和图像生成
                        </p>
                    </div>

                    {/* 温度 */}
                    <div>
                        <label className="text-sm font-medium text-gray-700 mb-1.5 block">
                            温度 (Temperature): {config.temperature}
                        </label>
                        <input
                            type="range"
                            min="0"
                            max="1"
                            step="0.1"
                            value={config.temperature}
                            onChange={(e) => setConfig({ ...config, temperature: parseFloat(e.target.value) })}
                            className="w-full"
                        />
                    </div>

                    {/* Max Tokens */}
                    <div>
                        <label className="text-sm font-medium text-gray-700 mb-1.5 block">
                            最大 Token 数
                        </label>
                        <input
                            type="number"
                            value={config.maxTokens}
                            onChange={(e) => setConfig({ ...config, maxTokens: parseInt(e.target.value) || 2000 })}
                            className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300"
                        />
                    </div>

                    {/* 状态 */}
                    <div className={`flex items-center gap-2 text-sm ${validation.valid ? 'text-green-600' : 'text-amber-600'}`}>
                        {validation.valid ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                        {validation.message}
                    </div>
                </div>

                <div className="p-5 border-t border-gray-100 flex gap-3">
                    <button
                        onClick={handleSave}
                        className="flex-1 bg-gradient-purple text-white rounded-lg py-2 text-sm font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                    >
                        {saved ? <><Check className="w-4 h-4" /> 已保存</> : <><Save className="w-4 h-4" /> 保存</>}
                    </button>
                    <button
                        onClick={onClose}
                        className="px-4 bg-gray-100 text-gray-600 rounded-lg py-2 text-sm font-medium hover:bg-gray-200 transition-colors"
                    >
                        取消
                    </button>
                </div>
            </div>
        </div>
    );
};

export default APIConfigPanel;
