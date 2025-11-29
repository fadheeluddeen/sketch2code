import { Card } from './ui/card';
import { Upload, Sparkles, Download, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useInView } from 'motion/react';
import { useRef } from 'react';

const steps = [
  {
    icon: Upload,
    title: 'Upload Your Sketch',
    description: 'Drag and drop or upload a photo of your hand-drawn UI sketch. We support all common image formats.',
    step: '01',
  },
  {
    icon: Sparkles,
    title: 'AI Analyzes',
    description: 'Our advanced AI engine analyzes your sketch, identifying UI components, layout, and design intent.',
    step: '02',
  },
  {
    icon: Download,
    title: 'Get Clean Code',
    description: 'Download production-ready HTML, CSS, and optionally React or Vue code in seconds.',
    step: '03',
  },
];

export function HowItWorks() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <div ref={ref} className="container mx-auto px-4 py-20">
      <div className="text-center mb-16">
        <motion.h2 
          className="text-4xl md:text-5xl mb-4"
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.5 }}
        >
          How It Works
        </motion.h2>
        <motion.p 
          className="text-xl text-slate-600 max-w-2xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          Three simple steps to transform your ideas into reality
        </motion.p>
      </div>

      <div className="max-w-5xl mx-auto">
        <div className="grid md:grid-cols-3 gap-8 relative">
          {/* Connection lines for desktop */}
          <div className="hidden md:block absolute top-20 left-0 right-0 h-0.5 bg-gradient-to-r from-purple-200 via-blue-200 to-purple-200 z-0" 
               style={{ width: 'calc(100% - 120px)', left: '60px' }} 
          />

          {steps.map((step, index) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ duration: 0.5, delay: index * 0.2 }}
              className="relative z-10"
            >
              <Card className="p-6 text-center h-full bg-white shadow-lg hover:shadow-xl transition-shadow border-2">
                {/* Step number */}
                <div className="absolute -top-4 -right-4 bg-gradient-to-br from-purple-600 to-blue-600 text-white w-12 h-12 rounded-full flex items-center justify-center text-sm">
                  {step.step}
                </div>

                {/* Icon */}
                <div className="bg-gradient-to-br from-purple-100 to-blue-100 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <step.icon className="size-10 text-purple-600" />
                </div>

                <h3 className="text-xl mb-3">{step.title}</h3>
                <p className="text-slate-600">{step.description}</p>
              </Card>

              {/* Arrow for mobile */}
              {index < steps.length - 1 && (
                <div className="md:hidden flex justify-center my-4">
                  <ArrowRight className="size-6 text-purple-400 rotate-90" />
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
