import { Hero } from './components/Hero';
import { Features } from './components/Features';
import { HowItWorks } from './components/HowItWorks';
import { InteractiveDemo } from './components/InteractiveDemo';
import { Stats } from './components/Stats';
import { CTA } from './components/CTA';
import { Footer } from './components/Footer';

export default function App() {
    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
            <Hero />
            <Stats />
            <InteractiveDemo />
            <Features />
            <HowItWorks />
            <CTA />
            <Footer />
        </div>
    );
}
