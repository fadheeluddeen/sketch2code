import { Button } from './ui/button';
import { ArrowRight, Github } from 'lucide-react';
import { motion } from 'motion/react';
import { useInView } from 'motion/react';
import { useRef } from 'react';

export function CTA() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <div ref={ref} className="container mx-auto px-4 py-20">
      <motion.div 
        className="relative bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-600 rounded-3xl p-12 md:p-20 text-center overflow-hidden"
        initial={{ opacity: 0, y: 40 }}
        animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
        transition={{ duration: 0.6 }}
      >
        {/* Background pattern */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMTZjMCAxLjEtLjkgMi0yIDJzLTItLjktMi0yIC45LTIgMi0yIDIgLjkgMiAybTAgMjRjMCAxLjEtLjkgMi0yIDJzLTItLjktMi0yIC45LTIgMi0yIDIgLjkgMiAyIi8+PC9nPjwvZz48L3N2Zz4=')] opacity-30" />
        
        <div className="relative z-10 max-w-3xl mx-auto text-white">
          <h2 className="text-4xl md:text-5xl mb-6">
            Ready to Transform Your Sketches?
          </h2>
          <p className="text-xl mb-10 text-purple-100">
            Join thousands of developers and designers who are already using Sketch2Code 
            to speed up their workflow and bring ideas to life faster.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              className="gap-2 bg-white text-purple-600 hover:bg-slate-100 shadow-xl"
            >
              Start Converting Now
              <ArrowRight className="size-4" />
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="gap-2 border-white text-white hover:bg-white/10"
            >
              <Github className="size-4" />
              View on GitHub
            </Button>
          </div>

          <p className="mt-8 text-sm text-purple-100">
            Free forever • No credit card required • Open source
          </p>
        </div>

        {/* Decorative elements */}
        <div className="absolute top-10 left-10 w-20 h-20 bg-white/10 rounded-full blur-xl" />
        <div className="absolute bottom-10 right-10 w-32 h-32 bg-white/10 rounded-full blur-xl" />
      </motion.div>
    </div>
  );
}
