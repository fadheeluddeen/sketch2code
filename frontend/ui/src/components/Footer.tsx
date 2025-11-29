import { FileCode, Github, Twitter, Linkedin } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50">
      <div className="container mx-auto px-4 py-12">
        <div className="grid md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-gradient-to-br from-purple-600 to-blue-600 p-2 rounded-xl">
                <FileCode className="size-5 text-white" />
              </div>
              <span className="tracking-tight">Sketch2Code</span>
            </div>
            <p className="text-sm text-slate-600 mb-4">
              Transform hand-drawn sketches into production-ready code with AI.
            </p>
            <div className="flex gap-3">
              <a href="#" className="bg-slate-200 p-2 rounded-lg hover:bg-slate-300 transition-colors">
                <Github className="size-4" />
              </a>
              <a href="#" className="bg-slate-200 p-2 rounded-lg hover:bg-slate-300 transition-colors">
                <Twitter className="size-4" />
              </a>
              <a href="#" className="bg-slate-200 p-2 rounded-lg hover:bg-slate-300 transition-colors">
                <Linkedin className="size-4" />
              </a>
            </div>
          </div>

          {/* Product */}
          <div>
            <h4 className="mb-4">Product</h4>
            <ul className="space-y-2 text-sm text-slate-600">
              <li><a href="#" className="hover:text-purple-600 transition-colors">Features</a></li>
              <li><a href="#" className="hover:text-purple-600 transition-colors">How It Works</a></li>
              <li><a href="#" className="hover:text-purple-600 transition-colors">Pricing</a></li>
              <li><a href="#" className="hover:text-purple-600 transition-colors">Roadmap</a></li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="mb-4">Resources</h4>
            <ul className="space-y-2 text-sm text-slate-600">
              <li><a href="#" className="hover:text-purple-600 transition-colors">Documentation</a></li>
              <li><a href="#" className="hover:text-purple-600 transition-colors">API Reference</a></li>
              <li><a href="#" className="hover:text-purple-600 transition-colors">Blog</a></li>
              <li><a href="#" className="hover:text-purple-600 transition-colors">Support</a></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="mb-4">Company</h4>
            <ul className="space-y-2 text-sm text-slate-600">
              <li><a href="#" className="hover:text-purple-600 transition-colors">About</a></li>
              <li><a href="#" className="hover:text-purple-600 transition-colors">Careers</a></li>
              <li><a href="#" className="hover:text-purple-600 transition-colors">Privacy</a></li>
              <li><a href="#" className="hover:text-purple-600 transition-colors">Terms</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-200 mt-12 pt-8 text-center text-sm text-slate-600">
          <p>&copy; {new Date().getFullYear()} Sketch2Code. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
