'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Shield, Zap, Star } from 'lucide-react';

export default function HeroSection() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    // Floating particles
    const particles: { x: number; y: number; r: number; vx: number; vy: number; alpha: number }[] = [];
    for (let i = 0; i < 40; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 3 + 1,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        alpha: Math.random() * 0.4 + 0.1,
      });
    }

    let animId: number;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0, 65, 130, ${p.alpha})`;
        ctx.fill();
      });
      // Connect nearby particles
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 100) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(0, 65, 130, ${0.06 * (1 - dist / 100)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      animId = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden bg-surface">
      {/* Canvas background */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />

      {/* Ambient blobs */}
      <div className="absolute top-1/4 right-0 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-secondary-container/20 rounded-full blur-[100px] pointer-events-none" />

      <div className="relative z-10 max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">

          {/* Left: Copy */}
          <div className={`lg:col-span-6 space-y-8 transition-all duration-700 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            {/* Pill badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-secondary-container/30 border border-secondary-container/50">
              <span className="w-2 h-2 rounded-full bg-tertiary-fixed-dim animate-pulse-slow" />
              <span className="text-xs font-label uppercase tracking-[0.15em] text-secondary font-semibold">
                ArogyaNexa Excellence
              </span>
            </div>

            {/* Headline */}
            <div className="space-y-3">
              <h1 className="font-headline text-5xl sm:text-6xl lg:text-7xl text-primary leading-[1.05] tracking-tight">
                Your Health,
                <br />
                <span className="italic font-normal text-on-surface">Precisely</span>
                <br />
                Delivered.
              </h1>
              <p className="text-on-surface-variant text-lg sm:text-xl max-w-lg leading-relaxed font-body font-light">
                A premium pharmacy platform where clinical precision meets human care. AI-powered, pharmacist-verified, delivered to your door.
              </p>
            </div>

            {/* Search bar */}
            <div className="flex items-center gap-2 p-1.5 bg-surface-container-lowest rounded-xl shadow-primary-md border border-outline-variant/10 max-w-lg">
              <input
                type="text"
                placeholder="Search medicines, supplements..."
                className="flex-1 bg-transparent border-none outline-none px-3 py-2.5 text-on-surface placeholder:text-outline text-sm"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const val = (e.target as HTMLInputElement).value.trim();
                    if (val) window.location.href = `/products?keyword=${encodeURIComponent(val)}`;
                  }
                }}
              />
              <Link
                href="/products"
                className="btn-primary text-sm py-2.5 px-5 rounded-lg"
              >
                Search <ArrowRight size={16} />
              </Link>
            </div>

            {/* Quick chips */}
            <div className="flex flex-wrap gap-2">
              <span className="text-xs text-outline italic">Try:</span>
              {['Paracetamol', 'Vitamin D3', 'Omega-3', 'Insulin'].map((term) => (
                <Link
                  key={term}
                  href={`/products?keyword=${term}`}
                  className="text-xs px-3 py-1 border border-outline-variant rounded-full hover:bg-surface-container-low text-on-surface-variant transition-colors"
                >
                  {term}
                </Link>
              ))}
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-3 gap-6 pt-6 border-t border-outline-variant/15">
              {[
                { value: '10,000+', label: 'Medicines' },
                { value: '24/7', label: 'Expert Support' },
                { value: '100%', label: 'Verified' },
              ].map((stat) => (
                <div key={stat.label}>
                  <div className="text-2xl font-headline font-semibold text-primary">{stat.value}</div>
                  <div className="section-label mt-0.5">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Visual */}
          <div className={`lg:col-span-6 relative transition-all duration-700 delay-200 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            <div className="relative">
              {/* Main card */}
              <div className="relative aspect-[4/5] rounded-3xl overflow-hidden shadow-primary-lg bg-gradient-to-br from-primary to-primary-container rotate-1 hover:rotate-0 transition-transform duration-700 group">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center text-white/20 space-y-4">
                    <span className="material-symbols-outlined text-[120px]">medication</span>
                  </div>
                </div>
                {/* Overlay content */}
                <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-transparent to-transparent" />
                <div className="absolute bottom-8 left-6 right-6 glass-card p-5 rounded-2xl border border-white/20">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                      <Shield size={20} className="text-white" />
                    </div>
                    <div>
                      <p className="text-white font-medium text-sm">Clinically Verified</p>
                      <p className="text-white/70 text-xs">Board-certified pharmacist review</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating card — top left */}
              <div className="absolute -top-6 -left-6 hidden lg:block w-44 bg-surface-container-lowest rounded-2xl shadow-primary-md p-4 border border-outline-variant/10 animate-float">
                <span className="material-symbols-outlined text-tertiary text-3xl">medication</span>
                <div className="mt-3">
                  <div className="h-1.5 w-full bg-surface-container-high rounded-full overflow-hidden">
                    <div className="h-full w-3/4 bg-tertiary rounded-full" />
                  </div>
                  <p className="section-label mt-2">Inventory Live</p>
                </div>
              </div>

              {/* Floating card — bottom right */}
              <div className="absolute -bottom-4 -right-4 hidden lg:block w-48 bg-surface-container-lowest rounded-2xl shadow-primary-md p-4 border border-outline-variant/10 animate-float" style={{ animationDelay: '2s' }}>
                <div className="flex items-center gap-2 mb-2">
                  <div className="flex -space-x-1">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="w-6 h-6 rounded-full bg-primary-fixed border-2 border-white flex items-center justify-center text-[10px] font-bold text-primary">
                        {i}
                      </div>
                    ))}
                  </div>
                  <span className="text-xs text-on-surface-variant">+2.4k today</span>
                </div>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} size={12} className="text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <p className="text-xs text-on-surface-variant mt-1">Trusted by patients</p>
              </div>

              {/* AI badge */}
              <div className="absolute top-6 right-6 hidden lg:flex items-center gap-2 bg-surface-container-lowest/90 backdrop-blur-sm px-3 py-2 rounded-full shadow-primary-sm border border-outline-variant/10">
                <Zap size={14} className="text-secondary" />
                <span className="text-xs font-medium text-on-surface">AI-Powered</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce">
        <div className="w-5 h-8 border-2 border-outline-variant rounded-full flex items-start justify-center pt-1.5">
          <div className="w-1 h-2 bg-outline rounded-full" />
        </div>
      </div>
    </section>
  );
}
