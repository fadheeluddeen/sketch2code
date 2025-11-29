import { useState, useRef } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Upload, Code2, Loader2, Check, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import axios from 'axios';

export function InteractiveDemo() {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedCode, setGeneratedCode] = useState<string>('');
  const [generatedCSS, setGeneratedCSS] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [copiedCSS, setCopiedCSS] = useState(false);
  const [useAI, setUseAI] = useState(false); // New state for AI mode
  const [isDragging, setIsDragging] = useState(false); // New state for drag and drop
  const fileInputRef = useRef<HTMLInputElement>(null);


  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      handleImageUpload(file); // Use existing image upload logic
    } else {
      setError('Please upload a valid image file (JPG, PNG)');
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleImageUpload(file);
    }
  };

  const handleImageUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      setUploadedImage(e.target?.result as string);
      setUploadedFile(file);
      setGeneratedCode(''); // Changed from null to ''
      setGeneratedCSS(null);
      setError(null);
    };
    reader.readAsDataURL(file);
  };

  const handleGenerate = async () => {
    if (!uploadedFile) return;

    setIsGenerating(true);
    setError(null);
    setGeneratedCode(''); // Added this line
    setGeneratedCSS(null); // Reset CSS as well

    const formData = new FormData();
    formData.append('sketch', uploadedFile);

    try {
      // Choose endpoint based on mode
      const endpoint = useAI ? '/api/generate-vlm' : '/api/analyze';

      const response = await axios.post(endpoint, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.success) { // Modified success condition
        setGeneratedCode(response.data.data.html);
        setGeneratedCSS(response.data.data.css || null); // Keep CSS generation
      }
    } catch (err: any) {
      console.error('Generation failed:', err); // Changed log message
      const msg =
        err.response?.data?.error ||
        (err.response?.status === 413
          ? 'Image too large. Maximum file size is 10MB.'
          : err.response?.status === 429
            ? 'Too many requests. Please wait and try again.'
            : 'Failed to analyze sketch. Please try again!.');
      setError(msg);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = async () => {
    if (!generatedCode) return;
    try {
      await navigator.clipboard.writeText(generatedCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleCopyCSS = async () => {
    if (!generatedCSS) return;
    try {
      await navigator.clipboard.writeText(generatedCSS);
      setCopiedCSS(true);
      setTimeout(() => setCopiedCSS(false), 2000);
    } catch (err) {
      console.error('Failed to copy CSS:', err);
    }
  };

  const handleDownload = () => {
    if (!generatedCode) return;
    const blob = new Blob([generatedCode], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'generated-ui.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setUploadedImage(null);
    setUploadedFile(null);
    setGeneratedCode(''); // Fixed: Set to empty string instead of null
    setGeneratedCSS(null);
    setIsGenerating(false);
    setError(null);
  };

  return (
    <div className="relative min-h-screen overflow-hidden overflow-x-hidden border-0 outline-none ring-0 bg-gradient-to-br from-slate-50 via-purple-50 to-blue-50" style={{ border: 'none', outline: 'none', boxShadow: 'none' }}>
      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 py-20 outline-none ring-0">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl mb-4 text-black font-bold">See It In Action</h2>
          <p className="text-xl text-slate-200/80 max-w-2xl mx-auto">
            Try our demo by uploading a UI sketch and watch the magic happen
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mx-auto px-4 border-0 outline-none ring-0" style={{ border: 'none', outline: 'none', boxShadow: 'none' }}>
          {/* Input Card */}
          <Card className="p-6 shadow-lg bg-white/95 backdrop-blur border-0 outline-none">
            <div className="flex items-center gap-2 mb-4">
              <Upload className="size-5 text-purple-600" />
              <span>Input Sketch</span>
            </div>

            <div
              className={`relative rounded-lg p-8 min-h-[300px] transition-all ${isDragging ? 'bg-purple-50 border-2 border-dashed border-purple-400' : 'bg-slate-50/50 hover:bg-slate-100/50'
                }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <AnimatePresence mode="wait">
                {uploadedImage ? (
                  <motion.div
                    key="uploaded"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="relative"
                  >
                    <img
                      src={uploadedImage}
                      alt="Uploaded sketch"
                      className="w-full h-64 object-contain rounded-lg"
                    />
                    <button
                      onClick={handleReset}
                      className="absolute top-2 right-2 bg-white rounded-full p-2 shadow-lg hover:bg-slate-100 transition-colors"
                    >
                      <X className="size-4" />
                    </button>
                  </motion.div>
                ) : (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center justify-center h-full py-12 text-center"
                  >
                    <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Upload className="size-8 text-purple-600" />
                    </div>
                    <p>No Sketch Uploaded Yet</p>
                    <p className="text-sm text-slate-500 mt-2 max-w-xs">
                      Drag & drop your sketch or click "Browse Files" to upload.
                    </p>
                    <p className="text-sm text-slate-500 mt-1">
                      Supports JPG, PNG, GIF, BMP (Max 10MB)
                    </p>
                    <Button
                      onClick={() => fileInputRef.current?.click()}
                      variant="outline"
                      size="sm"
                      className="mt-4"
                    >
                      Browse Files
                    </Button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileSelect}
                      className="hidden"
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {uploadedImage && (
              <div className="mt-4 relative z-50">
                {/* Mode Toggle */}
                <div className="flex items-center justify-center gap-4 mb-6 relative z-50">
                  <span
                    className={`text-sm font-medium cursor-pointer ${!useAI ? 'text-purple-600' : 'text-slate-500'}`}
                    onClick={() => setUseAI(false)}
                  >
                    Standard
                  </span>
                  <button
                    onClick={() => setUseAI(!useAI)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 cursor-pointer ${useAI ? 'bg-purple-600' : 'bg-slate-200'
                      }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${useAI ? 'translate-x-6' : 'translate-x-1'
                        }`}
                    />
                  </button>
                  <span
                    className={`text-sm font-medium cursor-pointer ${useAI ? 'text-purple-600' : 'text-slate-500'}`}
                    onClick={() => setUseAI(true)}
                  >
                    AI Agent (Gemini)
                  </span>
                </div>

                <Button
                  onClick={handleGenerate}
                  disabled={!uploadedFile || isGenerating}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white py-6 text-lg shadow-lg hover:shadow-purple-500/25 transition-all duration-300 relative z-50 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                  style={{ backgroundColor: '#9333ea', color: '#ffffff' }} // Force styles to ensure visibility
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      {useAI ? 'AI Agent Working...' : 'Analyzing Sketch...'}
                    </>
                  ) : (
                    <>
                      <Code2 className="mr-2 h-5 w-5" />
                      Generate Code
                    </>
                  )}
                </Button>
              </div>
            )}
          </Card>

          {/* Output Card */}
          <Card className="p-6 shadow-lg bg-white/95 backdrop-blur border-0 outline-none">
            <div className="flex items-center gap-2 mb-4">
              <Code2 className="size-5 text-blue-600" />
              <span>Generated Code</span>
            </div>

            <div className="relative rounded-lg p-8 min-h-[300px] bg-slate-50/50 transition-all hover:bg-slate-100/50">
              <AnimatePresence mode="wait">
                {isGenerating ? (
                  <motion.div
                    key="loading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center justify-center h-full py-12"
                  >
                    <Loader2 className="size-12 text-purple-600 animate-spin mb-4" />
                    <p className="text-slate-600">Analyzing your sketch...</p>
                    <p className="text-sm text-slate-500 mt-2">This will take just a moment</p>
                  </motion.div>
                ) : generatedCode ? (
                  <motion.div
                    key="code"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="h-full"
                  >
                    <div className="flex items-center gap-2 bg-green-100 text-green-700 px-3 py-2 rounded-lg mb-4">
                      <Check className="size-4" />
                      <span className="text-sm">Code generated successfully!</span>
                    </div>

                    {/* HTML Code */}
                    <div className="mb-4">
                      <h4 className="text-sm font-semibold mb-2 text-slate-700">HTML</h4>
                      <pre className="text-xs overflow-auto h-32 bg-slate-900 text-green-400 p-4 rounded-lg">
                        <code>{generatedCode}</code>
                      </pre>
                    </div>

                    {/* CSS Code */}
                    {generatedCSS && (
                      <div className="mb-4">
                        <h4 className="text-sm font-semibold mb-2 text-slate-700">CSS</h4>
                        <pre className="text-xs overflow-auto h-32 bg-slate-900 text-green-400 p-4 rounded-lg">
                          <code>{generatedCSS}</code>
                        </pre>
                      </div>
                    )}

                    <div className="flex gap-2 mt-4">
                      <Button size="sm" className="flex-1" onClick={handleCopy}>
                        {copied ? <Check className="size-4 mr-1" /> : null}
                        {copied ? 'Copied!' : 'Copy HTML'}
                      </Button>
                      {generatedCSS && (
                        <Button size="sm" className="flex-1" onClick={handleCopyCSS}>
                          {copiedCSS ? <Check className="size-4 mr-1" /> : null}
                          {copiedCSS ? 'Copied!' : 'Copy CSS'}
                        </Button>
                      )}
                      <Button size="sm" variant="outline" className="flex-1" onClick={handleDownload}>
                        Download
                      </Button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center justify-center h-full py-12 text-center"
                  >
                    <div className="bg-slate-200 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Code2 className="size-8 text-slate-400" />
                    </div>
                    <p>No Code Generated Yet</p>
                    <p className="text-sm text-slate-500 mt-2 max-w-xs">
                      Upload a sketch and click "Generate Code" to see the magic happen here.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </Card>
        </div>

        {/* Error notification */}
        {error && (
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
        )}
      </div>
    </div>
  );
}