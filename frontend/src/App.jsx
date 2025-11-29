import React, { useState, useCallback, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, Code, Eye, Download, Loader2, FileCode, Image as ImageIcon, CheckCircle, Copy, Check } from 'lucide-react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import axios from 'axios';

function App() {
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [activeTab, setActiveTab] = useState('preview');
    const [error, setError] = useState(null);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        return () => {
            if (preview) {
                URL.revokeObjectURL(preview);
            }
        };
    }, [preview]);

    const onDrop = useCallback((acceptedFiles) => {
        const selectedFile = acceptedFiles[0];
        if (preview) {
            URL.revokeObjectURL(preview);
        }
        setFile(selectedFile);
        setPreview(URL.createObjectURL(selectedFile));
        setResult(null);
        setError(null);
    }, [preview]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.bmp']
        },
        multiple: false,
        maxSize: 10 * 1024 * 1024
    });

    const handleAnalyze = async () => {
        if (!file) return;

        setLoading(true);
        setError(null);

        const formData = new FormData();
        formData.append('sketch', file);

        try {
            const response = await axios.post('/api/analyze', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            setResult(response.data.data);
            setActiveTab('preview');
        } catch (err) {
            console.error('Error analyzing sketch:', err);

            const msg =
                err.response?.data?.error ||
                (err.response?.status === 413
                    ? 'Image too large. Maximum file size is 10MB. Try a smaller file.'
                    : err.response?.status === 429
                        ? 'Too many requests. Please wait a minute and try again.'
                        : err.response?.status === 400
                            ? 'Invalid image file. Please upload a valid image (JPG, PNG, GIF, BMP).'
                            : 'Failed to analyze sketch. Please try again.');

            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    const handleDownload = () => {
        if (!result) return;

        const blob = new Blob([result.html], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'generated-ui.html';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const handleCopy = async () => {
        if (!result) return;

        try {
            await navigator.clipboard.writeText(result.html);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy:', err);
            setError('Failed to copy to clipboard');
        }
    };

    const formatFileSize = (bytes) => {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    };

    return (
        <div className="min-h-screen text-slate-900 font-sans relative overflow-hidden">
            {/* Video Background */}
            <video
                autoPlay
                loop
                muted
                playsInline
                className="fixed top-0 left-0 w-full h-full object-cover z-0"
            >
                <source src="/assets/background.mp4" type="video/mp4" />
            </video>

            {/* Overlay for better readability */}
            <div className="fixed top-0 left-0 w-full h-full bg-slate-900/50 backdrop-blur-sm z-0"></div>

            {/* Content */}
            <div className="relative z-10">
                <header className="bg-white/90 backdrop-blur-md border-b border-slate-200/50 sticky top-0 z-50 shadow-lg">
                    <div className="container mx-auto px-4 py-4 flex justify-between items-center">
                        <div className="flex items-center gap-2">
                            <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                                <FileCode size={24} />
                            </div>
                            <div>
                                <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
                                    Sketch2Code
                                </h1>
                            </div>
                        </div>
                        <div className="flex gap-4">
                            <a href="#" className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors">Documentation</a>
                            <a href="#" className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors">GitHub</a>
                        </div>
                    </div>
                </header>

                <main className="container mx-auto px-4 py-8">
                    <div className="max-w-6xl mx-auto">

                        {!result && !loading && (
                            <div className="text-center mb-12">
                                <h2 className="text-4xl font-bold mb-4 text-white drop-shadow-lg">
                                    Turn Hand-Drawn Sketches into <span className="text-indigo-400">Functional HTML</span>
                                </h2>
                                <p className="text-lg text-slate-200 max-w-2xl mx-auto drop-shadow-md">
                                    Upload a photo of your UI sketch and our local AI engine will convert it into clean, responsive HTML & CSS code instantly.
                                </p>
                            </div>
                        )}

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            <div className="space-y-6">
                                <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-xl border border-slate-200/50 overflow-hidden">
                                    <div className="p-4 border-b border-slate-100 bg-slate-50/80 flex justify-between items-center">
                                        <h3 className="font-semibold text-slate-700 flex items-center gap-2">
                                            <ImageIcon size={18} className="text-indigo-500" />
                                            Input Sketch
                                        </h3>
                                        {file && (
                                            <div className="flex items-center gap-3">
                                                <span className="text-xs text-slate-500">
                                                    {formatFileSize(file.size)}
                                                    {file.size > 8 * 1024 * 1024 && (
                                                        <span className="text-amber-600 ml-1">(Near 10MB limit)</span>
                                                    )}
                                                </span>
                                                <button
                                                    onClick={() => {
                                                        setFile(null);
                                                        if (preview) URL.revokeObjectURL(preview);
                                                        setPreview(null);
                                                        setResult(null);
                                                    }}
                                                    className="text-xs text-red-500 hover:text-red-600 font-medium"
                                                >
                                                    Clear
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                    <div className="p-6">
                                        {!preview ? (
                                            <div
                                                {...getRootProps()}
                                                className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all duration-300 ${isDragActive
                                                    ? 'border-indigo-500 bg-indigo-50 scale-[1.02]'
                                                    : 'border-slate-300 hover:border-indigo-400 hover:bg-slate-50'
                                                    }`}
                                            >
                                                <input {...getInputProps()} />
                                                <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                                    <Upload size={32} />
                                                </div>
                                                <p className="text-lg font-medium text-slate-700 mb-2">
                                                    {isDragActive ? 'Drop the sketch here...' : 'Drag & drop your sketch'}
                                                </p>
                                                <p className="text-sm text-slate-500">
                                                    Supports JPG, PNG, GIF, BMP (Max 10MB)
                                                </p>
                                            </div>
                                        ) : (
                                            <div className="relative group rounded-xl overflow-hidden border border-slate-200">
                                                <img
                                                    src={preview}
                                                    alt="Uploaded sketch"
                                                    className="w-full h-auto max-h-[500px] object-contain bg-slate-100"
                                                />
                                                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                    <button
                                                        {...getRootProps()}
                                                        className="bg-white text-slate-900 px-4 py-2 rounded-lg font-medium shadow-lg hover:bg-slate-100 transition-colors"
                                                    >
                                                        <input {...getInputProps()} />
                                                        Change Image
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {file && !result && (
                                        <div className="p-4 border-t border-slate-100 bg-slate-50/80 flex justify-end">
                                            <button
                                                onClick={handleAnalyze}
                                                disabled={loading}
                                                className="btn-primary flex items-center gap-2"
                                            >
                                                {loading ? (
                                                    <>
                                                        <Loader2 size={20} className="animate-spin" />
                                                        Analyzing...
                                                    </>
                                                ) : (
                                                    <>
                                                        Generate Code
                                                        <Code size={20} />
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {loading && (
                                    <div className="bg-white/95 backdrop-blur-md rounded-xl p-6 shadow-xl border border-slate-200/50 space-y-4">
                                        <h4 className="font-medium text-slate-700 mb-4">Processing Pipeline</h4>
                                        <div className="space-y-3">
                                            <div className="flex items-center gap-3 text-sm text-slate-600">
                                                <div className="w-5 h-5 rounded-full bg-green-100 text-green-600 flex items-center justify-center">
                                                    <CheckCircle size={12} />
                                                </div>
                                                <span>Preprocessing image with Sharp</span>
                                            </div>
                                            <div className="flex items-center gap-3 text-sm text-slate-600">
                                                <div className="w-5 h-5 rounded-full bg-green-100 text-green-600 flex items-center justify-center">
                                                    <CheckCircle size={12} />
                                                </div>
                                                <span>Detecting shapes with Image-JS</span>
                                            </div>
                                            <div className="flex items-center gap-3 text-sm text-indigo-600 font-medium animate-pulse">
                                                <div className="w-5 h-5 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin"></div>
                                                <span>Extracting text with Tesseract OCR...</span>
                                            </div>
                                            <div className="flex items-center gap-3 text-sm text-slate-400">
                                                <div className="w-5 h-5 rounded-full border-2 border-slate-200"></div>
                                                <span>Generating HTML structure</span>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="space-y-6">
                                {result ? (
                                    <>
                                        <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-xl border border-slate-200/50 overflow-hidden h-full flex flex-col">
                                            <div className="p-2 border-b border-slate-200 flex gap-2 bg-slate-50/80 flex-wrap">
                                                <button
                                                    onClick={() => setActiveTab('preview')}
                                                    className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all ${activeTab === 'preview'
                                                        ? 'bg-white text-indigo-600 shadow-sm'
                                                        : 'text-slate-600 hover:bg-slate-200'
                                                        }`}
                                                >
                                                    <Eye size={16} />
                                                    Live Preview
                                                </button>
                                                <button
                                                    onClick={() => setActiveTab('code')}
                                                    className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all ${activeTab === 'code'
                                                        ? 'bg-white text-indigo-600 shadow-sm'
                                                        : 'text-slate-600 hover:bg-slate-200'
                                                        }`}
                                                >
                                                    <Code size={16} />
                                                    HTML Code
                                                </button>
                                                <button
                                                    onClick={() => setActiveTab('analysis')}
                                                    className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all ${activeTab === 'analysis'
                                                        ? 'bg-white text-indigo-600 shadow-sm'
                                                        : 'text-slate-600 hover:bg-slate-200'
                                                        }`}
                                                >
                                                    <FileCode size={16} />
                                                    Debug
                                                </button>
                                                <div className="flex-1"></div>
                                                <button
                                                    onClick={handleCopy}
                                                    className="px-4 py-2 rounded-lg text-sm font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 flex items-center gap-2 transition-colors"
                                                >
                                                    {copied ? <Check size={16} className="text-green-600" /> : <Copy size={16} />}
                                                    {copied ? 'Copied!' : 'Copy'}
                                                </button>
                                                <button
                                                    onClick={handleDownload}
                                                    className="px-4 py-2 rounded-lg text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700 flex items-center gap-2 transition-colors shadow-sm"
                                                >
                                                    <Download size={16} />
                                                    Download
                                                </button>
                                            </div>

                                            <div className="flex-1 overflow-hidden relative bg-slate-100">
                                                {activeTab === 'preview' && (
                                                    <iframe
                                                        srcDoc={result.html}
                                                        title="Preview"
                                                        className="w-full h-full min-h-[600px] border-0 bg-white"
                                                        sandbox="allow-scripts"
                                                    />
                                                )}
                                                {activeTab === 'code' && (
                                                    <div className="h-full overflow-auto max-h-[600px] custom-scrollbar">
                                                        <SyntaxHighlighter
                                                            language="html"
                                                            style={vscDarkPlus}
                                                            customStyle={{ margin: 0, height: '100%', borderRadius: 0 }}
                                                            showLineNumbers={true}
                                                        >
                                                            {result.html}
                                                        </SyntaxHighlighter>
                                                    </div>
                                                )}
                                                {activeTab === 'analysis' && (
                                                    <div className="h-full overflow-auto max-h-[600px] p-4 custom-scrollbar">
                                                        <div className="bg-slate-900 rounded-lg p-4 text-xs">
                                                            <h4 className="text-green-400 font-semibold mb-3">Analysis Result (Debug)</h4>
                                                            <pre className="text-slate-300 whitespace-pre-wrap break-all">
                                                                {JSON.stringify(result.analysis, null, 2)}
                                                            </pre>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    <div className="h-full min-h-[400px] bg-white/80 backdrop-blur-md rounded-2xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 p-8 text-center shadow-xl">
                                        <div className="w-20 h-20 bg-white rounded-full shadow-sm flex items-center justify-center mb-4">
                                            <Code size={40} className="text-slate-300" />
                                        </div>
                                        <h3 className="text-xl font-semibold text-slate-500 mb-2">No Code Generated Yet</h3>
                                        <p className="max-w-xs mx-auto">
                                            Upload a sketch and click "Generate Code" to see the magic happen here.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </main>

                {
                    error && (
                        <div className="fixed bottom-4 right-4 bg-red-50 text-red-600 px-6 py-4 rounded-xl shadow-lg border border-red-100 flex items-center gap-3 max-w-md z-50">
                            <div className="w-2 h-2 bg-red-500 rounded-full flex-shrink-0"></div>
                            <p className="text-sm">{error}</p>
                            <button
                                onClick={() => setError(null)}
                                className="ml-auto text-red-400 hover:text-red-600"
                            >
                                ✕
                            </button>
                        </div>
                    )
                }
            </div >
        </div >
    );
}

export default App;
