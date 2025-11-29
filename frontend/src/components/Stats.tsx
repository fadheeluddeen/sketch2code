import { motion } from 'motion/react';
import { useInView } from 'motion/react';
import { useRef, useState, useEffect } from 'react';

const stats = [
  { value: '10K+', label: 'Sketches Converted', isLive: true },
  { value: '87%', label: 'Accuracy Rate', isLive: false },
  { value: '<2s', label: 'Average Conversion Time', isLive: false },
  { value: '5+', label: 'Active Users', isLive: false },
];

export function Stats() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const [liveCount, setLiveCount] = useState(10234);

  useEffect(() => {
    const interval = setInterval(() => {
      setLiveCount(prev => prev + Math.floor(Math.random() * 3) + 1);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const formatLiveCount = (count: number) => {
    if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}K+`;
    }
    return `${count}+`;
  };

  return (
    <div ref={ref} className="container mx-auto px-4 py-16">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            className="text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
          >
            <div className="text-4xl md:text-5xl bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-2">
              {stat.isLive ? formatLiveCount(liveCount) : stat.value}
            </div>
            <div className="text-slate-600">
              {stat.label}
              {stat.isLive && (
                <span className="ml-2 inline-flex items-center">
                  <span className="relative flex size-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full size-2 bg-green-500"></span>
                  </span>
                </span>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}