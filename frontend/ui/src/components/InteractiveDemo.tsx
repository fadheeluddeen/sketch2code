import { useState, useRef } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Upload, Code2, Loader2, Check, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ImageWithFallback } from './figma/ImageWithFallback';

export function InteractiveDemo() {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      handleImageUpload(file);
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
      setGeneratedCode(null);
    };
    reader.readAsDataURL(file);
  };

  const handleGenerate = () => {
    setIsGenerating(true);
    // Simulate code generation
    setTimeout(() => {
      setIsGenerating(false);
      setGeneratedCode(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Generated Page</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: sans-serif; padding: 20px; }
    .container { max-width: 1200px; margin: 0 auto; }
    .header { padding: 20px 0; border-bottom: 1px solid #e5e5e5; }
    .hero { padding: 60px 0; text-align: center; }
    .hero h1 { font-size: 48px; margin-bottom: 20px; }
    .hero p { font-size: 20px; color: #666; }
  </style>
</head>
<body>
  <div class="container">
    <header class="header">
      <h1>Your Awesome App</h1>
    </header>
    <section class="hero">
      <h1>Welcome to Your App</h1>
      <p>This is your converted sketch!</p>
    </section>
  </div>
</body>
</html>`);
    }, 2000);
  };

  const handleReset = () => {
    setUploadedImage(null);
    setGeneratedCode(null);
    setIsGenerating(false);
  };

  return (
    <div className="container mx-auto px-4 py-20">
      <div className="text-center mb-12">
        <h2 className="text-4xl md:text-5xl mb-4">See It In Action</h2>
        <p className="text-xl text-slate-600 max-w-2xl mx-auto">
          Try our demo by uploading a UI sketch and watch the magic happen
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 max-w-6xl mx-auto">
        {/* Input Card */}
        <Card className="p-6 shadow-xl border-2">
          <div className="flex items-center gap-2 mb-4">
            <Upload className="size-5 text-purple-600" />
            <span>Input Sketch</span>
          </div>

          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`relative border-2 border-dashed rounded-lg p-8 transition-all ${
              isDragging
                ? 'border-purple-600 bg-purple-50'
                : uploadedImage
                ? 'border-slate-300'
                : 'border-slate-300 hover:border-purple-400 hover:bg-slate-50'
            }`}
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
                  className="text-center py-12"
                >
                  <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Upload className="size-8 text-purple-600" />
                  </div>
                  <p className="mb-2">Drag & drop your sketch</p>
                  <p className="text-sm text-slate-500 mb-4">
                    Supports JPG, PNG, GIF, BMP (Max 10MB)
                  </p>
                  <Button
                    onClick={() => fileInputRef.current?.click()}
                    variant="outline"
                    size="sm"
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

          {uploadedImage && !generatedCode && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4"
            >
              <Button
                onClick={handleGenerate}
                disabled={isGenerating}
                className="w-full gap-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Generating Code...
                  </>
                ) : (
                  <>
                    <Code2 className="size-4" />
                    Generate Code
                  </>
                )}
              </Button>
            </motion.div>
          )}
        </Card>

        {/* Output Card */}
        <Card className="p-6 shadow-xl border-2">
          <div className="flex items-center gap-2 mb-4">
            <Code2 className="size-5 text-blue-600" />
            <span>Generated Code</span>
          </div>

          <div className="relative border-2 border-dashed border-slate-300 rounded-lg p-8 min-h-[300px] bg-slate-50">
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
                  <pre className="text-xs overflow-auto h-48 bg-slate-900 text-green-400 p-4 rounded-lg">
                    <code>{generatedCode}</code>
                  </pre>
                  <div className="flex gap-2 mt-4">
                    <Button size="sm" className="flex-1">
                      Copy Code
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1">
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
    </div>
  );
}