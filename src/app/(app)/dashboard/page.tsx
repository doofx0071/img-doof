"use client";

export const dynamic = "force-dynamic";

import { useConvexAuth, useQuery, useMutation } from "convex/react";
import { api } from "@/../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Copy, Trash2, ImageIcon, ExternalLink, Upload, HardDrive, Eye } from "lucide-react";
import { toast } from "sonner";
import { Id } from "@/../convex/_generated/dataModel";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function DashboardPage() {
  const { isAuthenticated } = useConvexAuth();
  const user = useQuery(api.users.currentUser);
  const publicUrl = useQuery(api.settings.get, { key: "r2_public_url" });

  const images = useQuery(
    api.images.listByUser,
    user?._id ? { userId: user._id } : "skip"
  );

  const deleteImage = useMutation(api.images.deleteImage);

  const handleDelete = async (imageId: Id<"images">) => {
    try {
      await deleteImage({ imageId });
      toast.success("Image deleted");
    } catch {
      toast.error("Failed to delete image");
    }
  };

  const getImageUrl = (r2Key: string) => {
    const base = publicUrl || process.env.NEXT_PUBLIC_R2_PUBLIC_URL || "";
    return `${base}/${r2Key}`;
  };

  const copyUrl = (r2Key: string) => {
    navigator.clipboard.writeText(getImageUrl(r2Key));
    toast.success("URL copied!");
  };

  if (!user) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <p className="text-muted-foreground text-sm">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const totalSize = images?.reduce((acc, img) => acc + img.size, 0) ?? 0;
  const totalViews = images?.reduce((acc, img) => acc + img.views, 0) ?? 0;

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-8">
      {/* Welcome Section */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Welcome back, {user.name || "there"}
        </h1>
        <p className="text-muted-foreground mt-1">
          Here&apos;s an overview of your image uploads.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Upload className="h-4 w-4 text-primary" />
              Total Uploads
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{images?.length ?? 0}</p>
          </CardContent>
        </Card>
        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <HardDrive className="h-4 w-4 text-primary" />
              Storage Used
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{formatBytes(totalSize)}</p>
          </CardContent>
        </Card>
        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Eye className="h-4 w-4 text-primary" />
              Total Views
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{totalViews}</p>
          </CardContent>
        </Card>
      </div>

      {/* Image List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ImageIcon className="h-5 w-5 text-primary" />
            Your Uploads
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!images || images.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <ImageIcon className="h-8 w-8 text-primary/50" />
              </div>
              <p className="font-medium">No uploads yet</p>
              <p className="text-sm mt-1">Upload your first image to get started!</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Filename</TableHead>
                  <TableHead>Size</TableHead>
                  <TableHead>Views</TableHead>
                  <TableHead>Uploaded</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {images.map((image) => (
                  <TableRow key={image._id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded bg-primary/10 flex items-center justify-center shrink-0">
                          <ImageIcon className="h-4 w-4 text-primary" />
                        </div>
                        <span className="truncate max-w-[200px]">
                          {image.filename}
                        </span>
                        <Badge variant="outline" className="text-xs">
                          {image.mimeType.split("/")[1].toUpperCase()}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>{formatBytes(image.size)}</TableCell>
                    <TableCell>{image.views}</TableCell>
                    <TableCell>{formatDate(image.uploadedAt)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => copyUrl(image.r2Key)}
                          title="Copy URL"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          asChild
                        >
                          <a
                            href={getImageUrl(image.r2Key)}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Open image"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => handleDelete(image._id)}
                          title="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
