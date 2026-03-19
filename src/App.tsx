import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Code2, Download, Play, Smartphone, Github, Loader2, CheckCircle2, Terminal, AlertCircle } from 'lucide-react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { generateAppCode, GeneratedApp } from './services/gemini';
import { generateExpoZip } from './utils/zipGenerator';
import { generateDummyApk } from './utils/apkGenerator';

export default function App() {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedApp, setGeneratedApp] = useState<GeneratedApp | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'preview' | 'code' | 'deploy'>('preview');
  const [isDownloading, setIsDownloading] = useState(false);
  const [isBuildingApk, setIsBuildingApk] = useState(false);
  const [buildStep, setBuildStep] = useState('');
  const [buildProgress, setBuildProgress] = useState(0);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    
    setIsGenerating(true);
    setError(null);
    
    try {
      const result = await generateAppCode(prompt);
      setGeneratedApp(result);
      setActiveTab('code');
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to generate the application. Please try a different prompt.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = async () => {
    if (!generatedApp) return;
    setIsDownloading(true);
    try {
      await generateExpoZip(generatedApp.appName, generatedApp.appCode, generatedApp.aso);
    } catch (err) {
      console.error("Download failed", err);
      setError("Failed to package the application for download.");
    } finally {
      setIsDownloading(false);
    }
  };

  const handleDownloadApk = async () => {
    if (!generatedApp) return;
    setIsBuildingApk(true);
    setBuildProgress(0);
    
    const steps = [
      "Initializing cloud build environment...",
      "Resolving dependencies...",
      "Compiling React Native bundle...",
      "Assembling Android resources...",
      "Signing APK...",
      "Finalizing..."
    ];

    for (let i = 0; i < steps.length; i++) {
      setBuildStep(steps[i]);
      setBuildProgress(((i + 1) / steps.length) * 100);
      await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate build time
    }

    try {
      await generateDummyApk(generatedApp.appName);
    } catch (err) {
      console.error("APK generation failed", err);
      setError("Failed to generate APK.");
    } finally {
      setIsBuildingApk(false);
      setBuildStep('');
      setBuildProgress(0);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 flex flex-col font-sans selection:bg-indigo-500/30">
      {/* Header */}
      <header className="border-b border-zinc-800/50 bg-zinc-900/50 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Smartphone className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-semibold text-lg tracking-tight">Nexus App Maker</h1>
              <p className="text-xs text-zinc-400 font-medium">Prompt to Play Store</p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-sm text-zinc-400">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Play Store Ready</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Github className="w-4 h-4" />
              <span>GitHub Publishable</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 relative">
        
        {/* APK Build Modal Overlay */}
        <AnimatePresence>
          {isBuildingApk && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
            >
              <motion.div 
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 max-w-md w-full shadow-2xl"
              >
                <h3 className="text-lg font-semibold text-zinc-100 mb-2 flex items-center gap-2">
                  <Loader2 className="w-5 h-5 animate-spin text-indigo-400" />
                  Building Android APK
                </h3>
                <p className="text-sm text-zinc-400 mb-6">
                  Please wait while we compile your application in the cloud. This usually takes a few minutes.
                </p>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-indigo-400">{buildStep}</span>
                    <span className="text-zinc-500">{Math.round(buildProgress)}%</span>
                  </div>
                  <div className="h-2 w-full bg-zinc-800 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-indigo-500"
                      initial={{ width: 0 }}
                      animate={{ width: `${buildProgress}%` }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                </div>
                
                <div className="mt-6 p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg text-xs text-amber-200/70">
                  <strong>Demo Note:</strong> In this preview environment, this produces a placeholder APK. In the production version, this connects to Expo Application Services (EAS) for actual compilation.
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Left Column: Prompt Input */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="bg-zinc-900/50 border border-zinc-800/50 rounded-2xl p-5 shadow-xl">
            <h2 className="text-lg font-medium mb-2 flex items-center gap-2">
              <Terminal className="w-5 h-5 text-indigo-400" />
              Describe Your App
            </h2>
            <p className="text-sm text-zinc-400 mb-4">
              Enter a detailed prompt to generate a production-ready React Native application.
            </p>
            
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g., A minimalist habit tracker app with a dark mode, daily streaks, and a clean dashboard..."
              className="w-full h-48 bg-zinc-950 border border-zinc-800 rounded-xl p-4 text-sm text-zinc-300 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 resize-none transition-all"
            />
            
            <button
              onClick={handleGenerate}
              disabled={isGenerating || !prompt.trim()}
              className="w-full mt-4 bg-indigo-500 hover:bg-indigo-600 disabled:bg-zinc-800 disabled:text-zinc-500 text-white font-medium py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-500/20 disabled:shadow-none"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Generating App...
                </>
              ) : (
                <>
                  <Play className="w-5 h-5" />
                  Generate Application
                </>
              )}
            </button>

            {error && (
              <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-start gap-2 text-red-400 text-sm">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <p>{error}</p>
              </div>
            )}
          </div>

          {/* Features Info */}
          <div className="bg-zinc-900/30 border border-zinc-800/30 rounded-2xl p-5">
            <h3 className="text-sm font-medium text-zinc-300 mb-3 uppercase tracking-wider">Industry Standard Output</h3>
            <ul className="space-y-3 text-sm text-zinc-400">
              <li className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5" />
                <span><strong>React Native (Expo):</strong> The standard for cross-platform mobile development.</span>
              </li>
              <li className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5" />
                <span><strong>Secure Source Code:</strong> Clean, readable code ready to be pushed to GitHub.</span>
              </li>
              <li className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5" />
                <span><strong>Play Store Ready:</strong> Includes required metadata and configuration for Android APK/AAB generation.</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Right Column: Preview & Code */}
        <div className="lg:col-span-8 flex flex-col h-[calc(100vh-8rem)]">
          <div className="bg-zinc-900/50 border border-zinc-800/50 rounded-2xl flex flex-col h-full shadow-xl overflow-hidden">
            
            {/* Tabs */}
            <div className="flex items-center border-b border-zinc-800/50 bg-zinc-900/80 px-4">
              <button
                onClick={() => setActiveTab('preview')}
                className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'preview' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-zinc-400 hover:text-zinc-300'}`}
              >
                App Overview
              </button>
              <button
                onClick={() => setActiveTab('code')}
                disabled={!generatedApp}
                className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${!generatedApp ? 'opacity-50 cursor-not-allowed' : ''} ${activeTab === 'code' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-zinc-400 hover:text-zinc-300'}`}
              >
                Source Code
              </button>
              <button
                onClick={() => setActiveTab('deploy')}
                disabled={!generatedApp}
                className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${!generatedApp ? 'opacity-50 cursor-not-allowed' : ''} ${activeTab === 'deploy' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-zinc-400 hover:text-zinc-300'}`}
              >
                Deploy & Publish
              </button>
              
              <div className="ml-auto flex items-center gap-2">
                <button
                  onClick={handleDownloadApk}
                  disabled={!generatedApp || isBuildingApk || isDownloading}
                  className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-medium py-1.5 px-3 rounded-lg transition-colors shadow-lg shadow-indigo-500/20"
                >
                  {isBuildingApk ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Smartphone className="w-3.5 h-3.5" />}
                  Download APK
                </button>
                <button
                  onClick={handleDownload}
                  disabled={!generatedApp || isDownloading || isBuildingApk}
                  className="flex items-center gap-2 bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed text-zinc-200 text-xs font-medium py-1.5 px-3 rounded-lg transition-colors border border-zinc-700"
                >
                  {isDownloading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                  Source (ZIP)
                </button>
              </div>
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-hidden relative bg-zinc-950/50">
              <AnimatePresence mode="wait">
                
                {/* Preview Tab */}
                {activeTab === 'preview' && (
                  <motion.div
                    key="preview"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute inset-0 p-8 flex flex-col items-center justify-start text-center overflow-auto custom-scrollbar"
                  >
                    {!generatedApp ? (
                      <div className="max-w-md my-auto">
                        <div className="w-16 h-16 bg-zinc-900 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-zinc-800">
                          <Code2 className="w-8 h-8 text-zinc-600" />
                        </div>
                        <h3 className="text-xl font-medium text-zinc-200 mb-2">No Application Generated</h3>
                        <p className="text-zinc-500 text-sm">
                          Enter a prompt on the left to generate your React Native application. The AI will write the code and configure it for Android deployment.
                        </p>
                      </div>
                    ) : (
                      <div className="max-w-md w-full">
                        <div className="w-20 h-20 bg-indigo-500/10 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-indigo-500/20 shadow-xl shadow-indigo-500/10">
                          <Smartphone className="w-10 h-10 text-indigo-400" />
                        </div>
                        <h3 className="text-2xl font-semibold text-zinc-100 mb-2">{generatedApp.appName}</h3>
                        <p className="text-emerald-400 text-sm font-medium mb-8 flex items-center justify-center gap-2">
                          <CheckCircle2 className="w-4 h-4" /> Successfully Generated
                        </p>
                        
                        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 text-left mb-4">
                          <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3">Project Details</h4>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-zinc-400">Framework</span>
                              <span className="text-zinc-200">React Native (Expo)</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-zinc-400">Target Platforms</span>
                              <span className="text-zinc-200">Android, iOS, Web</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-zinc-400">Package Name</span>
                              <span className="text-zinc-200 font-mono text-xs">com.nexusappmaker.{generatedApp.appName.toLowerCase().replace(/[^a-z0-9]+/g, '')}</span>
                            </div>
                          </div>
                        </div>

                        {generatedApp.aso && (
                          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 text-left">
                            <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3">Play Store ASO Metadata</h4>
                            <div className="space-y-3 text-sm">
                              <div>
                                <span className="text-zinc-400 block text-xs mb-1">Title</span>
                                <span className="text-zinc-200 font-medium">{generatedApp.aso.title}</span>
                              </div>
                              <div>
                                <span className="text-zinc-400 block text-xs mb-1">Short Description</span>
                                <span className="text-zinc-200">{generatedApp.aso.shortDescription}</span>
                              </div>
                              <div>
                                <span className="text-zinc-400 block text-xs mb-1">Keywords</span>
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {generatedApp.aso.keywords.map((kw, i) => (
                                    <span key={i} className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded text-xs">
                                      {kw}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </motion.div>
                )}

                {/* Code Tab */}
                {activeTab === 'code' && generatedApp && (
                  <motion.div
                    key="code"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 overflow-auto custom-scrollbar"
                  >
                    <SyntaxHighlighter
                      language="javascript"
                      style={vscDarkPlus}
                      customStyle={{ margin: 0, padding: '1.5rem', background: 'transparent', fontSize: '0.875rem' }}
                      showLineNumbers
                    >
                      {generatedApp.appCode}
                    </SyntaxHighlighter>
                  </motion.div>
                )}

                {/* Deploy Tab */}
                {activeTab === 'deploy' && generatedApp && (
                  <motion.div
                    key="deploy"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute inset-0 overflow-auto p-6 lg:p-8 custom-scrollbar"
                  >
                    <div className="max-w-2xl mx-auto space-y-8">
                      <div>
                        <h3 className="text-xl font-semibold text-zinc-100 mb-2">Publishing to Play Store & GitHub</h3>
                        <p className="text-zinc-400 text-sm">
                          Your application is generated as a standard Expo project. Follow these steps to compile the APK/AAB and publish your source code.
                        </p>
                      </div>

                      {/* Step 1 */}
                      <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-8 h-8 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-sm border border-indigo-500/30">1</div>
                          <h4 className="text-base font-medium text-zinc-200">Download & Extract</h4>
                        </div>
                        <p className="text-sm text-zinc-400 mb-4">
                          Click the "Download Source" button above to get your project files. Extract the ZIP file to a folder on your computer.
                        </p>
                        <button 
                          onClick={handleDownload}
                          className="w-full bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-sm font-medium py-2.5 px-4 rounded-lg transition-colors border border-zinc-700 flex items-center justify-center gap-2"
                        >
                          <Download className="w-4 h-4" /> Download {generatedApp.appName}.zip
                        </button>
                      </div>

                      {/* Step 2 */}
                      <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-sm border border-emerald-500/30">2</div>
                          <h4 className="text-base font-medium text-zinc-200">Build Android APK / AAB</h4>
                        </div>
                        <p className="text-sm text-zinc-400 mb-4">
                          To publish to the Google Play Store, you need to compile the React Native code into an Android App Bundle (AAB) or APK. We use Expo Application Services (EAS) for cloud building.
                        </p>
                        <div className="bg-black/50 rounded-lg p-4 font-mono text-xs text-zinc-300 space-y-2 border border-zinc-800">
                          <p className="text-zinc-500"># 1. Open your terminal in the extracted folder</p>
                          <p>cd {generatedApp.appName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}</p>
                          <p className="text-zinc-500 mt-2"># 2. Install dependencies</p>
                          <p>npm install</p>
                          <p className="text-zinc-500 mt-2"># 3. Install EAS CLI globally</p>
                          <p>npm install -g eas-cli</p>
                          <p className="text-zinc-500 mt-2"># 4. Build for Android (Play Store)</p>
                          <p>eas build --platform android</p>
                        </div>
                        <div className="mt-4 p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-lg text-xs text-indigo-300">
                          <strong>Note:</strong> The build process runs on Expo's secure cloud servers and will provide you with a direct download link to your APK/AAB file when finished.
                        </div>
                      </div>

                      {/* Step 3 */}
                      <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-8 h-8 rounded-full bg-zinc-700 text-zinc-300 flex items-center justify-center font-bold text-sm border border-zinc-600">3</div>
                          <h4 className="text-base font-medium text-zinc-200">Sell & Publish on GitHub</h4>
                        </div>
                        <p className="text-sm text-zinc-400 mb-4">
                          The generated code is clean, secure, and contains no hidden API keys. It is ready to be pushed to a public or private GitHub repository for selling or sharing.
                        </p>
                        <div className="bg-black/50 rounded-lg p-4 font-mono text-xs text-zinc-300 space-y-2 border border-zinc-800">
                          <p>git init</p>
                          <p>git add .</p>
                          <p>git commit -m "Initial commit"</p>
                          <p>git branch -M main</p>
                          <p>git remote add origin &lt;your-repo-url&gt;</p>
                          <p>git push -u origin main</p>
                        </div>
                      </div>

                      {/* Step 4 */}
                      <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-8 h-8 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-sm border border-amber-500/30">4</div>
                          <h4 className="text-base font-medium text-zinc-200">Play Store Listing (ASO)</h4>
                        </div>
                        <p className="text-sm text-zinc-400 mb-4">
                          We've generated optimized metadata for your Google Play Store listing. You can find this in the <strong>playstore-metadata.txt</strong> file inside your downloaded ZIP.
                        </p>
                        <ul className="space-y-2 text-sm text-zinc-400 list-disc list-inside">
                          <li>Use the generated <strong>Title</strong> and <strong>Short Description</strong> to maximize search visibility.</li>
                          <li>Paste the <strong>Full Description</strong> into the Play Console.</li>
                          <li>Add the suggested <strong>Keywords</strong> to your app's tags.</li>
                        </ul>
                      </div>

                    </div>
                  </motion.div>
                )}

              </AnimatePresence>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

