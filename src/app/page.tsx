"use client";

export const dynamic = "force-dynamic";

import { UploadZone } from "@/components/upload-zone";
import { Zap, Shield, Link as LinkIcon } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-[calc(100vh-3.5rem)]">
      {/* Hero */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
            Image to URL Converter
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto mb-10">
            Transform your images into permanent, shareable URLs instantly.
            Free, fast, and reliable image hosting for everyone.
          </p>

          <UploadZone />
        </div>
      </section>

      {/* Features */}
      <section className="py-16 border-t bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center space-y-2">
              <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Zap className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold">Lightning Fast</h3>
              <p className="text-sm text-muted-foreground">
                Upload and get your URL in under 3 seconds. Powered by global
                CDN for fast delivery anywhere.
              </p>
            </div>
            <div className="text-center space-y-2">
              <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold">Secure & Private</h3>
              <p className="text-sm text-muted-foreground">
                Your images are stored securely on enterprise-grade
                infrastructure with zero data loss.
              </p>
            </div>
            <div className="text-center space-y-2">
              <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <LinkIcon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold">Permanent Links</h3>
              <p className="text-sm text-muted-foreground">
                Your image URLs never expire. Share them anywhere — forums,
                social media, emails, or websites.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-6 border-t">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} ImageToURL. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
