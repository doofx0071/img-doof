"use client";

export const dynamic = "force-dynamic";

import { useState, useEffect, useCallback } from "react";
import { useConvexAuth, useQuery, useMutation } from "convex/react";
import { api } from "@/../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ImageIcon,
  Users,
  HardDrive,
  Eye,
  Flag,
  Trash2,
  Ban,
  CheckCircle,
  BarChart3,
  Settings,
  Globe,
  Plus,
  Loader2,
  Copy,
  Check,
  AlertTriangle,
  Shield,
} from "lucide-react";
import { toast } from "sonner";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  if (bytes < 1024 * 1024 * 1024)
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  return (bytes / (1024 * 1024 * 1024)).toFixed(2) + " GB";
}

function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function AdminPage() {
  const { isAuthenticated } = useConvexAuth();
  const user = useQuery(api.users.currentUser);

  const stats = useQuery(api.images.getStats);
  const allImages = useQuery(api.images.listAll);
  const allUsers = useQuery(api.users.listUsers);
  const dailyStats = useQuery(api.analytics.getDailyStats, { days: 30 });

  const flagImage = useMutation(api.images.flagImage);
  const deleteImage = useMutation(api.images.deleteImage);
  const toggleUserDisabled = useMutation(api.users.toggleUserDisabled);

  if (!user || user.role !== "admin") {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <p className="text-muted-foreground text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  const chartData =
    dailyStats?.map((d) => ({
      date: d.date.slice(5),
      uploads: d.uploads,
      size: Math.round(d.totalSize / (1024 * 1024)),
    })) ?? [];

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Shield className="h-6 w-6 text-primary" />
          Admin Panel
        </h1>
        <p className="text-muted-foreground mt-1">
          Manage images, users, and system settings.
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <ImageIcon className="h-4 w-4 text-primary" /> Total Uploads
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats?.totalUploads ?? 0}</p>
          </CardContent>
        </Card>
        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <HardDrive className="h-4 w-4 text-primary" /> Storage Used
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">
              {formatBytes(stats?.totalSize ?? 0)}
            </p>
          </CardContent>
        </Card>
        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Eye className="h-4 w-4 text-primary" /> Total Views
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats?.totalViews ?? 0}</p>
          </CardContent>
        </Card>
        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Users className="h-4 w-4 text-primary" /> Users
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{allUsers?.length ?? 0}</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="analytics" className="space-y-6">
        <TabsList className="bg-muted/50">
          <TabsTrigger value="analytics">
            <BarChart3 className="h-4 w-4 mr-1.5" /> Analytics
          </TabsTrigger>
          <TabsTrigger value="images">
            <ImageIcon className="h-4 w-4 mr-1.5" /> Images
          </TabsTrigger>
          <TabsTrigger value="users">
            <Users className="h-4 w-4 mr-1.5" /> Users
          </TabsTrigger>
          <TabsTrigger value="settings">
            <Settings className="h-4 w-4 mr-1.5" /> Settings
          </TabsTrigger>
        </TabsList>

        {/* Analytics Tab */}
        <TabsContent value="analytics">
          <Card>
            <CardHeader>
              <CardTitle>Upload Activity (Last 30 Days)</CardTitle>
            </CardHeader>
            <CardContent>
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis dataKey="date" className="text-xs" />
                    <YAxis className="text-xs" />
                    <Tooltip />
                    <Bar dataKey="uploads" fill="oklch(0.637 0.194 52)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <BarChart3 className="h-10 w-10 mx-auto mb-3 opacity-50" />
                  <p>No data yet</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Images Tab */}
        <TabsContent value="images">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                All Images
                {stats?.flaggedCount ? (
                  <Badge variant="destructive" className="ml-2">
                    {stats.flaggedCount} flagged
                  </Badge>
                ) : null}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Filename</TableHead>
                    <TableHead>Size</TableHead>
                    <TableHead>Views</TableHead>
                    <TableHead>Uploaded</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {allImages?.map((image) => (
                    <TableRow key={image._id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <div className="h-8 w-8 rounded bg-primary/10 flex items-center justify-center shrink-0">
                            <ImageIcon className="h-4 w-4 text-primary" />
                          </div>
                          <span className="truncate max-w-[200px]">
                            {image.filename}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>{formatBytes(image.size)}</TableCell>
                      <TableCell>{image.views}</TableCell>
                      <TableCell>{formatDate(image.uploadedAt)}</TableCell>
                      <TableCell>
                        {image.flagged ? (
                          <Badge variant="destructive">Flagged</Badge>
                        ) : (
                          <Badge variant="outline">Active</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={async () => {
                              await flagImage({
                                imageId: image._id,
                                flagged: !image.flagged,
                              });
                              toast.success(
                                image.flagged ? "Unflagged" : "Flagged"
                              );
                            }}
                            title={image.flagged ? "Unflag" : "Flag"}
                          >
                            <Flag
                              className={`h-3.5 w-3.5 ${image.flagged ? "text-destructive" : ""}`}
                            />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive"
                            onClick={async () => {
                              await deleteImage({ imageId: image._id });
                              toast.success("Image deleted");
                            }}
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
            </CardContent>
          </Card>
        </TabsContent>

        {/* Users Tab */}
        <TabsContent value="users">
          <Card>
            <CardHeader>
              <CardTitle>User Management</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Email</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {allUsers?.map((u) => (
                    <TableRow key={u._id}>
                      <TableCell className="font-medium">{u.email || "\u2014"}</TableCell>
                      <TableCell>{u.name || "\u2014"}</TableCell>
                      <TableCell>
                        <Badge
                          variant={u.role === "admin" ? "default" : "outline"}
                        >
                          {u.role}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {u.disabled ? (
                          <Badge variant="destructive">Disabled</Badge>
                        ) : (
                          <Badge variant="outline">Active</Badge>
                        )}
                      </TableCell>
                      <TableCell>{u.createdAt ? formatDate(u.createdAt) : "\u2014"}</TableCell>
                      <TableCell className="text-right">
                        {u.role !== "admin" && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={async () => {
                              await toggleUserDisabled({
                                userId: u._id,
                                disabled: !u.disabled,
                              });
                              toast.success(
                                u.disabled ? "User enabled" : "User disabled"
                              );
                            }}
                            title={u.disabled ? "Enable" : "Disable"}
                          >
                            {u.disabled ? (
                              <CheckCircle className="h-3.5 w-3.5 text-green-600" />
                            ) : (
                              <Ban className="h-3.5 w-3.5 text-destructive" />
                            )}
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings">
          <SettingsTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}

/* --- Settings Tab Component --- */

interface ManagedDomain {
  bucketId?: string;
  domain?: string;
  enabled?: boolean;
}

interface CustomDomain {
  domain: string;
  enabled: boolean;
  status?: { ownership: string; ssl: string };
}

interface Zone {
  id: string;
  name: string;
  status: string;
}

function SettingsTab() {
  const [loading, setLoading] = useState(true);
  const [managed, setManaged] = useState<ManagedDomain | null>(null);
  const [customDomains, setCustomDomains] = useState<CustomDomain[]>([]);
  const [zones, setZones] = useState<Zone[]>([]);
  const [toggling, setToggling] = useState(false);
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);
  const [selectedZone, setSelectedZone] = useState("");
  const [subdomain, setSubdomain] = useState("");
  const [copied, setCopied] = useState(false);

  const activeUrl = useQuery(api.settings.get, { key: "r2_public_url" });
  const setSetting = useMutation(api.settings.set);

  const fetchDomains = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/r2/domains");
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setManaged(data.managed);
      setCustomDomains(data.customDomains ?? []);
      setZones(data.zones ?? []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load R2 domain settings");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDomains();
  }, [fetchDomains]);

  const toggleManaged = async () => {
    setToggling(true);
    try {
      const newState = !managed?.enabled;
      const res = await fetch("/api/admin/r2/domains/managed", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: newState }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error);
      }
      toast.success(newState ? "R2.dev URL enabled" : "R2.dev URL disabled");
      await fetchDomains();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to toggle");
    } finally {
      setToggling(false);
    }
  };

  const addCustomDomain = async () => {
    const zone = zones.find((z) => z.id === selectedZone);
    if (!zone || !subdomain.trim()) {
      toast.error("Select a zone and enter a subdomain");
      return;
    }
    const domain = `${subdomain.trim()}.${zone.name}`;
    setAdding(true);
    try {
      const res = await fetch("/api/admin/r2/domains", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domain, zoneId: selectedZone }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error);
      }
      toast.success(`${domain} connected! It may take a few minutes to activate.`);
      setSubdomain("");
      await fetchDomains();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add domain");
    } finally {
      setAdding(false);
    }
  };

  const removeDomain = async (domain: string) => {
    setRemoving(domain);
    try {
      const res = await fetch("/api/admin/r2/domains", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domain }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error);
      }
      toast.success(`${domain} removed`);
      await fetchDomains();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to remove");
    } finally {
      setRemoving(null);
    }
  };

  const setAsPublicUrl = async (url: string) => {
    try {
      await setSetting({ key: "r2_public_url", value: url });
      toast.success(`Public URL set to ${url}`);
    } catch {
      toast.error("Failed to update public URL");
    }
  };

  const copyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const r2DevUrl = managed?.domain
    ? `https://${managed.domain}`
    : null;

  return (
    <div className="space-y-6">
      {/* Active Public URL */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5 text-primary" /> Active Public URL
          </CardTitle>
          <CardDescription>
            This URL is used to serve uploaded images to users.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {activeUrl ? (
            <div className="flex items-center gap-3">
              <code className="flex-1 px-3 py-2 bg-muted rounded-md text-sm">
                {activeUrl}
              </code>
              <Button
                variant="outline"
                size="icon"
                className="h-9 w-9"
                onClick={() => copyUrl(activeUrl)}
              >
                {copied ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              No public URL configured. Enable R2.dev or add a custom domain
              below, then click &quot;Set as Public URL&quot;.
            </p>
          )}
        </CardContent>
      </Card>

      {/* R2.dev Development URL */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            R2.dev Development URL
            <Badge variant="secondary" className="text-xs">
              Dev Only
            </Badge>
          </CardTitle>
          <CardDescription className="flex items-center gap-1">
            <AlertTriangle className="h-3.5 w-3.5" />
            Rate-limited and blocked in some regions. Use custom domains for
            production.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">
                Status:{" "}
                <Badge variant={managed?.enabled ? "default" : "outline"}>
                  {managed?.enabled ? "Enabled" : "Disabled"}
                </Badge>
              </p>
              {r2DevUrl && managed?.enabled && (
                <code className="text-xs text-muted-foreground mt-1 block">
                  {r2DevUrl}
                </code>
              )}
            </div>
            <div className="flex items-center gap-2">
              {r2DevUrl && managed?.enabled && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setAsPublicUrl(r2DevUrl)}
                >
                  Set as Public URL
                </Button>
              )}
              <Button
                variant={managed?.enabled ? "destructive" : "default"}
                size="sm"
                onClick={toggleManaged}
                disabled={toggling}
              >
                {toggling && (
                  <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
                )}
                {managed?.enabled ? "Disable" : "Enable"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Custom Domains */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5 text-primary" /> Custom Domains
          </CardTitle>
          <CardDescription>
            Connect your own domain for production use. The domain must be added
            as a zone in the same Cloudflare account.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Existing domains */}
          {customDomains.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Domain</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customDomains.map((d) => (
                  <TableRow key={d.domain}>
                    <TableCell className="font-medium">{d.domain}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          d.status?.ownership === "active"
                            ? "default"
                            : "secondary"
                        }
                      >
                        {d.status?.ownership ?? "unknown"}
                      </Badge>
                      {d.status?.ssl && (
                        <Badge variant="outline" className="ml-1">
                          SSL: {d.status.ssl}
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        {d.status?.ownership === "active" && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              setAsPublicUrl(`https://${d.domain}`)
                            }
                          >
                            Set as Public URL
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => removeDomain(d.domain)}
                          disabled={removing === d.domain}
                        >
                          {removing === d.domain ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" />
                          )}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">
              No custom domains connected.
            </p>
          )}

          {/* Add domain form */}
          {zones.length > 0 ? (
            <div className="border-t pt-4 space-y-3">
              <Label className="text-sm font-medium">Add Custom Domain</Label>
              <div className="flex items-end gap-2">
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">
                    Subdomain
                  </Label>
                  <Input
                    placeholder="cdn"
                    value={subdomain}
                    onChange={(e) => setSubdomain(e.target.value)}
                    className="w-32"
                  />
                </div>
                <span className="pb-2 text-muted-foreground">.</span>
                <div className="flex-1 space-y-1">
                  <Label className="text-xs text-muted-foreground">Zone</Label>
                  <Select value={selectedZone} onValueChange={setSelectedZone}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select zone..." />
                    </SelectTrigger>
                    <SelectContent>
                      {zones.map((z) => (
                        <SelectItem key={z.id} value={z.id}>
                          {z.name}
                          {z.status !== "active" && (
                            <span className="text-muted-foreground ml-1">
                              ({z.status})
                            </span>
                          )}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button onClick={addCustomDomain} disabled={adding}>
                  {adding ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Plus className="mr-2 h-4 w-4" />
                  )}
                  Connect
                </Button>
              </div>
              {subdomain && selectedZone && (
                <p className="text-xs text-muted-foreground">
                  Will connect:{" "}
                  <code>
                    {subdomain.trim()}.
                    {zones.find((z) => z.id === selectedZone)?.name}
                  </code>
                </p>
              )}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground border-t pt-4">
              No Cloudflare zones found on this account. Add a domain to your
              Cloudflare account first.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
