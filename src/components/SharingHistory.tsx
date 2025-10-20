import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Clock, User } from "lucide-react";

interface SharingLog {
  id: string;
  shared_with: string;
  shared_at: string;
  fields_shared: any;
}

interface SharingHistoryProps {
  credentialId: string;
  onClose: () => void;
}

export function SharingHistory({ credentialId }: SharingHistoryProps) {
  const [logs, setLogs] = useState<SharingLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSharingHistory();
  }, [credentialId]);

  const fetchSharingHistory = async () => {
    try {
      const { data, error } = await supabase
        .from("sharing_logs")
        .select("*")
        .eq("credential_id", credentialId)
        .order("shared_at", { ascending: false });

      if (error) throw error;
      setLogs(data || []);
    } catch (error: any) {
      toast.error("Failed to load sharing history");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="mt-6 backdrop-blur-sm bg-card/95 border-primary/10">
      <CardHeader>
        <CardTitle>Sharing History</CardTitle>
        <CardDescription>
          View when and with whom this credential was shared
        </CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-sm text-muted-foreground">Loading history...</p>
        ) : logs.length === 0 ? (
          <p className="text-sm text-muted-foreground">This credential hasn't been shared yet.</p>
        ) : (
          <div className="space-y-4">
            {logs.map((log) => (
              <div
                key={log.id}
                className="flex flex-col gap-2 p-4 rounded-lg border border-border bg-background/50"
              >
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">{log.shared_with}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  {new Date(log.shared_at).toLocaleString()}
                </div>
                <div className="flex flex-wrap gap-1 mt-2">
                  {log.fields_shared.map((field) => (
                    <Badge key={field} variant="secondary" className="text-xs">
                      {field.replace("_", " ")}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
