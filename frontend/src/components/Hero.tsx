import { Button } from './ui/button';
import { Github, FileCode, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import sceneryBg from '../../assets/scenary.jpg';

export function Hero() {
  return (
    <div className="relative overflow-hidden">
      {/* Background image */}
      <img
        src={sceneryBg}
        alt="Background scenery"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-br from-purple-600/30 via-blue-600/30 to-cyan-600/30" />

      {/* Navigation */}
      <nav className="relative z-10 container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <motion.div
            className="flex items-center gap-3"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="bg-gradient-to-br from-purple-600 to-blue-600 p-2 rounded-xl">
              <FileCode className="size-6 text-white" />
            </div>
            <span className="text-xl tracking-tight text-white font-bold">SketchFlow</span>
          </motion.div>

          <motion.div
            className="flex items-center gap-4"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <a href="#docs" className="text-slate-600 hover:text-slate-900 transition-colors">
              Documentation
            </a>
            <Button variant="outline" size="sm" className="gap-2">
              <Github className="size-4" />
              GitHub
            </Button>
          </motion.div>
        </div>
      </nav>

      {/* Hero content */}
      <div className="relative z-10 container mx-auto px-4 py-20 md:py-32">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 bg-purple-100 text-purple-700 px-4 py-2 rounded-full mb-8">
              <span className="relative flex size-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full size-2 bg-purple-500"></span>
              </span>
              <span className="text-sm">AI-Powered Sketch Conversion</span>
            </div>
          </motion.div>

          <motion.h1
            className="text-5xl md:text-7xl mb-6 text-white font-bold"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            Turn Hand-Drawn Sketches into{' '}
            <span className="text-white">
              Functional HTML
            </span>
          </motion.h1>

          <motion.p
            className="text-xl text-white/90 mb-12 max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            Upload a photo of your UI sketch and our local AI engine will convert it into clean,
            responsive HTML & CSS code instantly.
          </motion.p>

          <motion.div
            className="flex flex-col sm:flex-row gap-4 justify-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <Button size="lg" className="gap-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 shadow-lg shadow-purple-500/30">
              Get Started Free
              <ArrowRight className="size-4" />
            </Button>
            <Button size="lg" variant="outline" className="gap-2">
              Watch Demo
            </Button>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
