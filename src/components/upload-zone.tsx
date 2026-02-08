"use client";

import { useState, useCallback, useRef } from "react";
import { useMutation, useConvexAuth, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Upload, Copy, Check, Loader2, ImageIcon, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";

interface UploadResult {
  shortId: string;
  publicUrl: string;
  filename: string;
}

export function UploadZone() {
  const { isAuthenticated } = useConvexAuth();
  const user = useQuery(api.users.currentUser);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<UploadResult | null>(null);
  const [activeFormat, setActiveFormat] = useState<"bbcode" | "html" | "markdown" | null>(null);
  const [copied, setCopied] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const saveImage = useMutation(api.images.saveImage);
  const trackUpload = useMutation(api.analytics.trackUpload);

  const handleUpload = useCallback(
    async (file: File) => {
      setIsUploading(true);
      setProgress(10);
      setResult(null);
      setCopied(false);

      // Preview
      const reader = new FileReader();
      reader.onload = (e) => setPreview(e.target?.result as string);
      reader.readAsDataURL(file);

      try {
        // Step 1: Get presigned URL
        setProgress(20);
        const response = await fetch("/api/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            filename: file.name,
            contentType: file.type,
            size: file.size,
            isAuthenticated,
          }),
        });

        if (!response.ok) {
          const err = await response.json();
          throw new Error(err.error || "Upload failed");
        }

        const { presignedUrl, r2Key, shortId, publicUrl } =
          await response.json();

        // Step 2: Upload to R2
        setProgress(50);
        const uploadResponse = await fetch(presignedUrl, {
          method: "PUT",
          headers: { "Content-Type": file.type },
          body: file,
        });

        if (!uploadResponse.ok) {
          throw new Error("Failed to upload to storage");
        }

        setProgress(80);

        // Step 3: Save metadata to Convex
        await saveImage({
          shortId,
          r2Key,
          filename: file.name,
          mimeType: file.type,
          size: file.size,
        });

        // Step 4: Track analytics
        await trackUpload({
          size: file.size,
          userId: user?._id ? String(user._id) : undefined,
        });

        setProgress(100);
        setResult({ shortId, publicUrl, filename: file.name });
        toast.success("Image uploaded successfully!");
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Upload failed"
        );
        setPreview(null);
      } finally {
        setIsUploading(false);
      }
    },
    [user, saveImage, trackUpload, isAuthenticated]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleUpload(file);
    },
    [handleUpload]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleUpload(file);
    },
    [handleUpload]
  );

  const copyToClipboard = useCallback(
    async (text: string) => {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success("Copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    },
    []
  );

  const reset = useCallback(() => {
    setResult(null);
    setPreview(null);
    setProgress(0);
    setCopied(false);
    setActiveFormat(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, []);

  const maxSize = isAuthenticated ? "10MB" : "5MB";

  return (
    <div className="w-full max-w-[500px] ml-auto space-y-6">
      {!result ? (
        <Card
          className={`relative overflow-hidden border-2 border-dashed transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] cursor-pointer group ${isDragging
            ? "border-primary bg-primary/[0.03] scale-[1.02] shadow-2xl shadow-primary/20 ring-8 ring-primary/5"
            : "border-muted-foreground/20 hover:border-primary/40 hover:bg-muted/30 hover:shadow-2xl hover:shadow-primary/5"
            } ${isUploading ? "pointer-events-none opacity-90 shadow-none ring-0 border-primary/20" : ""}`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => !isUploading && fileInputRef.current?.click()}
        >
          {/* Decorative Background Glows */}
          <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-64 h-64 bg-primary/10 blur-[80px] rounded-full pointer-events-none group-hover:bg-primary/20 transition-colors duration-700" />
          <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/2 w-64 h-64 bg-rose-500/10 blur-[80px] rounded-full pointer-events-none group-hover:bg-rose-500/20 transition-colors duration-700" />

          <div className="relative flex flex-col items-center justify-center p-12 md:p-20 text-center z-10 backdrop-blur-[2px]">
            {isUploading ? (
              <div className="flex flex-col items-center w-full">
                {preview ? (
                  <div className="relative mb-8">
                    <img
                      src={preview}
                      alt="Preview"
                      className="w-32 h-32 object-cover rounded-[2rem] shadow-2xl ring-4 ring-background animate-pulse"
                    />
                    <div className="absolute inset-x-0 -bottom-2 h-1 bg-primary/20 rounded-full overflow-hidden blur-[1px]">
                      <div className="h-full bg-primary animate-[shimmer_1s_infinite]" style={{ width: '40%' }} />
                    </div>
                  </div>
                ) : (
                  <div className="relative h-20 w-20 mb-8">
                    <div className="absolute inset-0 rounded-full border-4 border-primary/10 border-t-primary animate-spin" />
                  </div>
                )}
                <h3 className="text-xl font-bold text-foreground mb-2">
                  Processing Image...
                </h3>
                <div className="w-full max-w-xs h-2.5 bg-muted rounded-full overflow-hidden mt-4 ring-1 ring-border">
                  <div
                    className="h-full bg-gradient-to-r from-primary to-rose-500 rounded-full transition-all duration-500 ease-out relative overflow-hidden"
                    style={{ width: `${progress}%` }}
                  >
                    <div className="absolute inset-0 bg-[linear-gradient(110deg,transparent_25%,rgba(255,255,255,0.3)_50%,transparent_75%)] bg-[length:200%_100%] animate-[shimmer_1.5s_infinite]" />
                  </div>
                </div>
                <p className="text-sm font-bold text-primary mt-3 tabular-nums">
                  {progress}%
                </p>
              </div>
            ) : (
              <>
                <div className="relative mb-8 group-hover:scale-110 transition-transform duration-500">
                  <div className="absolute inset-0 bg-primary/30 blur-3xl rounded-full scale-150 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                  <div className="relative h-24 w-24 rounded-3xl bg-gradient-to-br from-background via-muted/50 to-muted border shadow-inner flex items-center justify-center overflow-hidden ring-1 ring-border">
                    <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 to-transparent" />
                    <Upload className="h-10 w-10 text-primary/70 group-hover:text-primary group-hover:translate-y-[-4px] transition-all duration-300" />
                    {/* Floating Particles Decorations */}
                    <div className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-primary/30 animate-pulse" />
                    <div className="absolute bottom-4 left-3 w-1 h-1 rounded-full bg-rose-500/30 animate-pulse delay-700" />
                  </div>
                </div>
                <h3 className="text-2xl font-extrabold tracking-tight mb-3 text-foreground">
                  Drop your image here
                </h3>
                <p className="text-base text-muted-foreground mb-8 max-w-[280px]">
                  or <span className="text-primary font-bold decoration-primary/30 decoration-2 underline-offset-4 hover:underline">click to browse</span> from your files
                </p>
                <div className="flex items-center gap-3 text-xs font-bold text-muted-foreground/80 px-4 py-2 rounded-xl bg-background border shadow-xs">
                  <span className="text-foreground">JPEG, PNG, GIF, WebP</span>
                  <div className="w-1.5 h-1.5 rounded-full bg-primary/40" />
                  <span>Max {maxSize}</span>
                </div>
              </>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/gif,image/webp"
            className="hidden"
            onChange={handleFileSelect}
          />
        </Card>
      ) : (
        <Card className="relative overflow-hidden border-primary/20 shadow-xl shadow-primary/5 bg-gradient-to-br from-card to-muted/20">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-rose-400 to-primary" />
          <div className="p-6 md:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row items-start gap-6">
              <div className="relative flex-shrink-0 group">
                {preview ? (
                  <div className="relative">
                    <img
                      src={preview}
                      alt="Uploaded"
                      className="w-32 h-32 object-cover rounded-xl shadow-md ring-1 ring-border"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors rounded-xl" />
                  </div>

                ) : (
                  <div className="w-32 h-32 bg-primary/5 rounded-xl flex items-center justify-center border border-dashed border-primary/20">
                    <ImageIcon className="h-10 w-10 text-primary/40" />
                  </div>
                )}
              </div>

              <div className="flex-1 w-full space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-lg text-foreground mb-1">{result.filename}</h3>
                    <div className="flex items-center gap-2 text-sm text-primary font-medium">
                      <Check className="h-4 w-4" />
                      <span>Upload Complete</span>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" onClick={reset} className="text-muted-foreground hover:text-foreground">
                    <X className="h-5 w-5" />
                  </Button>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/70">
                    Direct Link
                  </label>
                  <div className="flex gap-2">
                    <div className="flex-1 relative">
                      <input
                        readOnly
                        value={result.publicUrl}
                        className="w-full text-sm bg-background/50 backdrop-blur rounded-lg px-4 py-2.5 font-mono border border-border focus:ring-2 focus:ring-primary/20 outline-hidden transition-all text-foreground"
                      />
                      <div className="absolute inset-0 rounded-lg ring-1 ring-inset ring-black/5 pointer-events-none" />
                    </div>

                    <Button
                      size="icon"
                      className={copied ? "bg-green-500 hover:bg-green-600 border-green-600 text-white" : ""}
                      variant={copied ? "default" : "default"}
                      onClick={() => copyToClipboard(result.publicUrl)}
                    >
                      {copied ? (
                        <Check className="h-4 w-4" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            {/* Documentation / Notepad Style View */}
            {activeFormat && (
              <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="relative rounded-2xl bg-zinc-950 border border-white/10 shadow-3xl group/snippet overflow-hidden">
                  {/* Subtle Top Bar */}
                  <div className="flex items-center justify-between px-5 py-3 bg-zinc-900/40 border-b border-white/5">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-white/5 border border-white/10">
                        <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                          {activeFormat}
                        </span>
                      </div>
                      <span className="text-[10px] text-zinc-500 font-medium italic">Ready to use</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 rounded-full text-zinc-600 hover:text-white transition-colors"
                      onClick={() => setActiveFormat(null)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>

                  {/* Snippet Content Area */}
                  <div className="relative p-6 bg-zinc-950/20">
                    <div className="mb-4">
                      <p className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1">How to use:</p>
                      <p className="text-xs text-zinc-400">
                        {activeFormat === "bbcode" && "Best for forums, message boards, and online communities that support vBulletin styling."}
                        {activeFormat === "html" && "Perfect for embedding directly into your website, blog, or custom HTML-based newsletters."}
                        {activeFormat === "markdown" && "Ideal for project readme files, Discord messages, Notion pages, and technical docs."}
                      </p>
                    </div>

                    <div className="flex items-start gap-4 p-4 rounded-xl bg-white/[0.02] border border-white/5">
                      <div className="flex-1 min-w-0 font-mono text-sm leading-relaxed text-zinc-100 selection:bg-primary/40 break-all whitespace-pre-wrap">
                        {activeFormat === "bbcode" && (
                          <>
                            <span className="text-zinc-500">[</span>
                            <span className="text-rose-500 font-bold">img</span>
                            <span className="text-zinc-500">]</span>
                            <span className="text-primary-foreground font-bold">{result.publicUrl}</span>
                            <span className="text-zinc-500">[</span>
                            <span className="text-zinc-500">/</span>
                            <span className="text-rose-500 font-bold">img</span>
                            <span className="text-zinc-500">]</span>
                          </>
                        )}
                        {activeFormat === "html" && (
                          <>
                            <span className="text-sky-400">&lt;img</span>
                            <span className="text-amber-400"> src</span>
                            <span className="text-zinc-500">=</span>
                            <span className="text-zinc-100 font-bold">"{result.publicUrl}"</span>
                            <br />
                            <span className="text-amber-400 pl-4">alt</span>
                            <span className="text-zinc-500">=</span>
                            <span className="text-zinc-400">"{result.filename}"</span>
                            <span className="text-sky-400"> /&gt;</span>
                          </>
                        )}
                        {activeFormat === "markdown" && (
                          <>
                            <span className="text-rose-500 font-bold">!</span>
                            <span className="text-zinc-500">[</span>
                            <span className="text-zinc-100">{result.filename}</span>
                            <span className="text-zinc-500">]</span>
                            <span className="text-zinc-500">(</span>
                            <span className="text-primary-foreground font-bold">{result.publicUrl}</span>
                            <span className="text-zinc-500">)</span>
                          </>
                        )}
                      </div>

                      <Button
                        variant="default"
                        size="sm"
                        className={`transition-all duration-300 flex-shrink-0 ${copied ? "bg-emerald-500 scale-105" : "bg-white/10 hover:bg-white/20 text-white"
                          }`}
                        onClick={() => {
                          const code = activeFormat === "bbcode"
                            ? `[img]${result.publicUrl}[/img]`
                            : activeFormat === "html"
                              ? `<img src="${result.publicUrl}" alt="${result.filename}" />`
                              : `![${result.filename}](${result.publicUrl})`;
                          copyToClipboard(code);
                        }}
                      >
                        {copied ? (
                          <>
                            <Check className="h-4 w-4 mr-2" />
                            <span className="text-[10px] font-bold uppercase">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4 mr-2" />
                            <span className="text-[10px] font-bold uppercase">Copy</span>
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 pt-2">
              <Button variant="outline" size="sm" className="text-xs h-9 rounded-xl border-dashed" onClick={reset}>
                New Upload
              </Button>
              <Button
                variant={activeFormat === "bbcode" ? "default" : "secondary"}
                size="sm"
                className={`text-xs h-9 rounded-xl transition-all duration-300 ${activeFormat === "bbcode" ? "shadow-lg shadow-primary/20" : "bg-muted/50 hover:bg-muted"}`}
                onClick={() => setActiveFormat(activeFormat === "bbcode" ? null : "bbcode")}
              >
                BBCode
              </Button>
              <Button
                variant={activeFormat === "html" ? "default" : "secondary"}
                size="sm"
                className={`text-xs h-9 rounded-xl transition-all duration-300 ${activeFormat === "html" ? "shadow-lg shadow-primary/20" : "bg-muted/50 hover:bg-muted"}`}
                onClick={() => setActiveFormat(activeFormat === "html" ? null : "html")}
              >
                HTML
              </Button>
              <Button
                variant={activeFormat === "markdown" ? "default" : "secondary"}
                size="sm"
                className={`text-xs h-9 rounded-xl transition-all duration-300 ${activeFormat === "markdown" ? "shadow-lg shadow-primary/20" : "bg-muted/50 hover:bg-muted"}`}
                onClick={() => setActiveFormat(activeFormat === "markdown" ? null : "markdown")}
              >
                Markdown
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
