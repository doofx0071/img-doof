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
    [user, saveImage, trackUpload]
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
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, []);

  const maxSize = isAuthenticated ? "10MB" : "5MB";

  return (
    <div className="w-full max-w-2xl mx-auto space-y-4">
      {!result ? (
        <Card
          className={`relative border-2 border-dashed transition-all duration-200 cursor-pointer ${
            isDragging
              ? "border-primary bg-primary/5 scale-[1.02]"
              : "border-muted-foreground/25 hover:border-primary/50"
          } ${isUploading ? "pointer-events-none opacity-70" : ""}`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => !isUploading && fileInputRef.current?.click()}
        >
          <div className="flex flex-col items-center justify-center p-12 text-center">
            {isUploading ? (
              <>
                {preview && (
                  <img
                    src={preview}
                    alt="Preview"
                    className="w-24 h-24 object-cover rounded-lg mb-4"
                  />
                )}
                <Loader2 className="h-10 w-10 text-primary animate-spin mb-4" />
                <p className="text-sm text-muted-foreground">
                  Uploading... {progress}%
                </p>
                <div className="w-full max-w-xs mt-3 bg-muted rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </>
            ) : (
              <>
                <div className="rounded-full bg-primary/10 p-4 mb-4">
                  <Upload className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-1">
                  Drop your image here
                </h3>
                <p className="text-sm text-muted-foreground mb-2">
                  or click to browse
                </p>
                <p className="text-xs text-muted-foreground">
                  JPEG, PNG, GIF, WebP • Max {maxSize}
                </p>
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
        <Card className="p-6 space-y-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              {preview ? (
                <img
                  src={preview}
                  alt="Uploaded"
                  className="w-16 h-16 object-cover rounded-lg"
                />
              ) : (
                <div className="w-16 h-16 bg-muted rounded-lg flex items-center justify-center">
                  <ImageIcon className="h-8 w-8 text-muted-foreground" />
                </div>
              )}
              <div>
                <p className="font-medium text-sm">{result.filename}</p>
                <p className="text-xs text-muted-foreground">
                  Uploaded successfully
                </p>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={reset}>
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-muted-foreground">
              Direct Image URL
            </label>
            <div className="flex gap-2">
              <input
                readOnly
                value={result.publicUrl}
                className="flex-1 text-sm bg-muted rounded-md px-3 py-2 font-mono"
              />
              <Button
                size="sm"
                variant={copied ? "default" : "outline"}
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

          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="text-xs" onClick={reset}>
              Upload Another
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="text-xs"
              onClick={() =>
                copyToClipboard(`[img]${result.publicUrl}[/img]`)
              }
            >
              Copy BBCode
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="text-xs"
              onClick={() =>
                copyToClipboard(
                  `<img src="${result.publicUrl}" alt="${result.filename}" />`
                )
              }
            >
              Copy HTML
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="text-xs"
              onClick={() =>
                copyToClipboard(`![${result.filename}](${result.publicUrl})`)
              }
            >
              Copy Markdown
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
