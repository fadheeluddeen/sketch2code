import { Card } from './ui/card';
import { Zap, Shield, Layers, Smartphone, Code2, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { useInView } from 'motion/react';
import { useRef } from 'react';

const features = [
  {
    icon: Zap,
    title: 'Lightning Fast',
    description: 'Convert sketches to code in under 2 seconds with our optimized AI engine.',
    color: 'from-yellow-600 to-orange-600',
  },
  {
    icon: Shield,
    title: '100% Private',
    description: 'All processing happens locally. Your sketches never leave your device.',
    color: 'from-green-600 to-emerald-600',
  },
  {
    icon: Layers,
    title: 'Clean Code',
    description: 'Get semantic, well-structured HTML and CSS that follows best practices.',
    color: 'from-blue-600 to-cyan-600',
  },
  {
    icon: Smartphone,
    title: 'Responsive Design',
    description: 'Generated code is mobile-first and works perfectly on all screen sizes.',
    color: 'from-purple-600 to-pink-600',
  },
  {
    icon: Code2,
    title: 'Framework Ready',
    description: 'Export to React, Vue, or vanilla HTML. Choose what works for you.',
    color: 'from-indigo-600 to-purple-600',
  },
  {
    icon: Sparkles,
    title: 'AI-Powered',
    description: 'Advanced computer vision understands your design intent accurately.',
    color: 'from-pink-600 to-rose-600',
  },
];

export function Features() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <div ref={ref} className="container mx-auto px-4 py-20 bg-slate-50">
      <div className="text-center mb-16">
        <motion.h2 
          className="text-4xl md:text-5xl mb-4"
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.5 }}
        >
          Why Choose Sketch2Code?
        </motion.h2>
        <motion.p 
          className="text-xl text-slate-600 max-w-2xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          Powerful features that make sketch-to-code conversion seamless and efficient
        </motion.p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
        {features.map((feature, index) => (
          <motion.div
            key={feature.title}
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
          >
            <Card className="p-6 h-full hover:shadow-xl transition-shadow border-2 hover:border-purple-200 group">
              <div className={`bg-gradient-to-br ${feature.color} w-12 h-12 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                <feature.icon className="size-6 text-white" />
              </div>
              <h3 className="text-xl mb-2">{feature.title}</h3>
              <p className="text-slate-600">{feature.description}</p>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
