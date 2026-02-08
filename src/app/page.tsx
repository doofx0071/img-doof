"use client";

export const dynamic = "force-dynamic";

import { UploadZone } from "@/components/upload-zone";
import { Navbar } from "@/components/navbar";
import { Zap, Shield, Link as LinkIcon, Flame, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <>
      <Navbar />
      <div className="min-h-[calc(100vh-3.5rem)]">
        {/* Hero */}
        <section className="relative py-24 md:py-32 overflow-hidden">
          {/* Warm gradient background */}
          <div className="absolute inset-x-0 top-0 h-[600px] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background pointer-events-none" />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] rounded-full bg-primary/5 blur-[100px] pointer-events-none" />

          <div className="container mx-auto px-4 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center text-center lg:text-left">
              {/* Left Column: Text Content */}
              <div className="space-y-8 animate-in fade-in slide-in-from-left-8 duration-700">
                <div>
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-bold mb-6">
                    <Flame className="h-4 w-4" />
                    <span>Free image hosting, forever</span>
                  </div>
                  <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-[1.1] mb-6">
                    Turn images into <br className="hidden md:block" />
                    <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-rose-500">
                      shareable links
                    </span> <br className="hidden md:block" />
                    instantly
                  </h1>
                  <p className="text-xl text-muted-foreground/90 max-w-xl leading-relaxed">
                    Upload any image and get a permanent, fast URL in seconds.
                    <span className="font-semibold text-foreground"> No sign-up required.</span>
                    Powered by a global CDN for lightning-quick delivery.
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-6 pt-2">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                      <Zap className="h-5 w-5" />
                    </div>
                    <span className="text-sm font-medium">Global Edge Network</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
                      <Shield className="h-5 w-5" />
                    </div>
                    <span className="text-sm font-medium">Encrypted Storage</span>
                  </div>
                </div>
              </div>

              {/* Right Column: Upload Zone */}
              <div className="relative animate-in fade-in slide-in-from-right-8 duration-700 delay-200">
                <div className="absolute -inset-4 bg-gradient-to-tr from-primary/20 via-primary/5 to-rose-500/20 blur-3xl opacity-50 rounded-[40px] pointer-events-none" />
                <div className="relative">
                  <UploadZone />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="py-24 bg-muted/40 relative">
          <div className="absolute inset-0 bg-gradient-to-b from-background to-transparent h-32 pointer-events-none" />

          <div className="container mx-auto px-4 relative z-10">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4 text-foreground">
                Power & Simplicity
              </h2>
              <p className="text-lg text-muted-foreground max-w-lg mx-auto">
                We stripped away the clutter to give you the fastest hosting experience possible.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              <div className="group text-center space-y-4 p-8 rounded-3xl bg-background border border-border/50 hover:border-primary/20 shadow-sm hover:shadow-xl hover:shadow-primary/5 transition-all duration-300">
                <div className="mx-auto w-14 h-14 rounded-2xl bg-primary/10 group-hover:bg-primary/20 flex items-center justify-center transition-colors">
                  <Zap className="h-7 w-7 text-primary" />
                </div>
                <h3 className="font-bold text-xl">Lightning Fast</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Optimized for speed. Your images traverse our global edge network to reach viewers instantly.
                </p>
              </div>
              <div className="group text-center space-y-4 p-8 rounded-3xl bg-background border border-border/50 hover:border-primary/20 shadow-sm hover:shadow-xl hover:shadow-primary/5 transition-all duration-300">
                <div className="mx-auto w-14 h-14 rounded-2xl bg-primary/10 group-hover:bg-primary/20 flex items-center justify-center transition-colors">
                  <Shield className="h-7 w-7 text-primary" />
                </div>
                <h3 className="font-bold text-xl">Secure & Private</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Enterprise-grade security standards. No tracking, no data mining, just secure hosting.
                </p>
              </div>
              <div className="group text-center space-y-4 p-8 rounded-3xl bg-background border border-border/50 hover:border-primary/20 shadow-sm hover:shadow-xl hover:shadow-primary/5 transition-all duration-300">
                <div className="mx-auto w-14 h-14 rounded-2xl bg-primary/10 group-hover:bg-primary/20 flex items-center justify-center transition-colors">
                  <LinkIcon className="h-7 w-7 text-primary" />
                </div>
                <h3 className="font-bold text-xl">Permanent Links</h3>
                <p className="text-muted-foreground leading-relaxed">
                  We don't delete your active images. Share freely knowing your links will stay alive.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-24 relative overflow-hidden">
          <div className="absolute inset-0 bg-primary/5 -skew-y-3 transform origin-bottom-left" />
          <div className="container mx-auto px-4 text-center relative z-10">
            <div className="max-w-2xl mx-auto">
              <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-6">
                Start sharing in seconds
              </h2>
              <p className="text-xl text-muted-foreground mb-10">
                Join thousands of creators who trust UpFlare for their hosting needs.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Button size="lg" className="h-12 px-8 text-lg rounded-full shadow-lg shadow-primary/25 hover:shadow-primary/40 font-semibold" asChild>
                  <Link href="/register">
                    Create Free Account
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button variant="outline" size="lg" className="h-12 px-8 text-lg rounded-full border-2" asChild>
                  <Link href="/login">Sign In</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-8 border-t bg-muted/20">
          <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Flame className="h-5 w-5 text-primary drop-shadow-sm" />
              <span className="font-logo font-bold italic text-xl tracking-tight leading-none bg-gradient-to-r from-primary via-primary/80 to-zinc-900 dark:to-zinc-100 bg-clip-text text-transparent pr-2 pb-0.5">
                UpFlare
              </span>
            </div>
            <p>&copy; {new Date().getFullYear()} UpFlare. All rights reserved.</p>
          </div>
        </footer>
      </div>
    </>
  );
}
