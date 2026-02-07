
import React, { useState } from 'react';
import { ViewType, AppState } from './types';
import { generateVirtualTryOn } from './services/geminiService';
import ImagePicker from './components/ImagePicker';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    modelImage: null,
    clothingImage: null,
    isProcessing: false,
    results: {
      [ViewType.FRONT]: null,
      [ViewType.SIDE]: null,
      [ViewType.BACK]: null,
    },
    error: null,
  });

  const [activeTab, setActiveTab] = useState<ViewType>(ViewType.FRONT);

  const handleProcess = async () => {
    if (!state.modelImage || !state.clothingImage) {
      setState(prev => ({ ...prev, error: "请上传模特照片和衣服图片。" }));
      return;
    }

    setState(prev => ({ 
      ...prev, 
      isProcessing: true, 
      error: null,
      results: { [ViewType.FRONT]: null, [ViewType.SIDE]: null, [ViewType.BACK]: null } 
    }));

    try {
      const viewsToGenerate = [ViewType.FRONT, ViewType.SIDE, ViewType.BACK];
      
      // Execute in parallel for speed
      const generationPromises = viewsToGenerate.map(async (view) => {
        try {
          const imageUrl = await generateVirtualTryOn(state.modelImage!, state.clothingImage!, view);
          setState(prev => ({
            ...prev,
            results: {
              ...prev.results,
              [view]: imageUrl
            }
          }));
        } catch (err: any) {
          console.error(`Error generating ${view} view:`, err);
          throw err;
        }
      });

      await Promise.all(generationPromises);
    } catch (err: any) {
      setState(prev => ({ ...prev, error: err.message || "生成试穿图像失败，请重试。" }));
    } finally {
      setState(prev => ({ ...prev, isProcessing: false }));
    }
  };

  const reset = () => {
    setState({
      modelImage: null,
      clothingImage: null,
      isProcessing: false,
      results: {
        [ViewType.FRONT]: null,
        [ViewType.SIDE]: null,
        [ViewType.BACK]: null,
      },
      error: null,
    });
  };

  const hasAnyResults = Object.values(state.results).some(val => val !== null);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="glass-effect sticky top-0 z-50 px-6 py-4 flex justify-between items-center shadow-sm bg-white/80">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
            <i className="fas fa-tshirt"></i>
          </div>
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
            TailorPro AI 虚拟试衣
          </h1>
        </div>
        <button 
          onClick={reset}
          className="text-gray-400 hover:text-red-500 transition-colors p-2"
          title="重置"
        >
          <i className="fas fa-trash-alt"></i>
        </button>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 flex flex-col gap-8">
          <section className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col gap-6">
            <h2 className="text-lg font-bold text-gray-800 border-l-4 border-indigo-600 pl-3">1. 设置您的模特</h2>
            <ImagePicker 
              label="模特照片"
              icon="fa-user"
              image={state.modelImage}
              description="请上传清晰的全身照"
              onImageSelect={(img) => setState(prev => ({ ...prev, modelImage: img }))}
            />
            
            <h2 className="text-lg font-bold text-gray-800 border-l-4 border-indigo-600 pl-3">2. 选择衣服</h2>
            <ImagePicker 
              label="衣服图片"
              icon="fa-shirt"
              image={state.clothingImage}
              description="请上传您想要试穿的衣服"
              onImageSelect={(img) => setState(prev => ({ ...prev, clothingImage: img }))}
            />

            <button
              onClick={handleProcess}
              disabled={state.isProcessing || !state.modelImage || !state.clothingImage}
              className={`w-full py-4 px-6 rounded-2xl font-bold text-white transition-all transform active:scale-95 shadow-xl flex items-center justify-center gap-3
                ${state.isProcessing || !state.modelImage || !state.clothingImage 
                  ? 'bg-gray-300 cursor-not-allowed shadow-none' 
                  : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200'}`}
            >
              {state.isProcessing ? (
                <>
                  <i className="fas fa-spinner fa-spin"></i>
                  正在生成...
                </>
              ) : (
                <>
                  <i className="fas fa-wand-magic-sparkles"></i>
                  开启魔法试穿
                </>
              )}
            </button>

            {state.error && (
              <div className="p-4 bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl flex gap-2 animate-fade-in">
                <i className="fas fa-circle-exclamation mt-1"></i>
                <p>{state.error}</p>
              </div>
            )}
          </section>
        </div>

        <div className="lg:col-span-8">
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden flex flex-col h-[700px]">
            <div className="flex border-b border-gray-100 p-2 bg-gray-50/50">
              {[ViewType.FRONT, ViewType.SIDE, ViewType.BACK].map((view) => (
                <button
                  key={view}
                  onClick={() => setActiveTab(view)}
                  className={`flex-1 py-3 px-4 rounded-xl text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2
                    ${activeTab === view 
                      ? 'bg-white text-indigo-600 shadow-sm' 
                      : 'text-gray-400 hover:text-gray-600'}`}
                >
                  <i className={`fas fa-${view === ViewType.FRONT ? 'user' : view === ViewType.SIDE ? 'user-tag' : 'user-shield'} text-xs`}></i>
                  {view === ViewType.FRONT ? '正面' : view === ViewType.SIDE ? '侧面' : '背面'}视图
                </button>
              ))}
            </div>

            <div className="flex-1 relative flex items-center justify-center bg-gray-50/20 p-6 overflow-hidden">
              {!hasAnyResults && !state.isProcessing && (
                <div className="text-center p-12 max-w-sm text-gray-400">
                  <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
                    <i className="fas fa-image text-3xl"></i>
                  </div>
                  <h3 className="text-lg font-bold text-gray-800 mb-2">准备好预览了吗？</h3>
                  <p className="text-sm">上传照片并点击“开启魔法试穿”即可预览。</p>
                </div>
              )}

              {state.isProcessing && !state.results[activeTab] && (
                <div className="text-center">
                  <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
                  <p className="text-indigo-600 font-medium animate-pulse">AI 正在为您定制服装...</p>
                  <p className="text-gray-400 text-xs mt-2 italic">正在渲染 {activeTab === ViewType.FRONT ? '正面' : activeTab === ViewType.SIDE ? '侧面' : '背面'} 效果</p>
                </div>
              )}

              {state.results[activeTab] && (
                <div className="w-full h-full flex items-center justify-center animate-fade-in">
                  <img 
                    src={state.results[activeTab]!} 
                    alt={`${activeTab} try-on view`}
                    className="max-h-full max-w-full object-contain rounded-2xl shadow-2xl"
                  />
                  <div className="absolute bottom-6 right-6 flex gap-2">
                    <a 
                      href={state.results[activeTab]!} 
                      download={`tryon-${activeTab}.png`}
                      className="bg-indigo-600 p-4 rounded-full text-white shadow-xl shadow-indigo-200 transition-all active:scale-90 hover:bg-indigo-700"
                    >
                      <i className="fas fa-download text-lg"></i>
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <footer className="p-6 text-center text-gray-400 text-xs border-t border-gray-100 bg-white">
        &copy; 2024 TailorPro AI 虚拟试衣. Powered by Google Gemini 2.5 Flash Image.
      </footer>
    </div>
  );
};

export default App;
