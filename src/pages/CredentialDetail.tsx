import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Share2, Shield, Calendar, Building, FileText, History } from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import { ShareCredentialDialog } from "@/components/ShareCredentialDialog";
import { SharingHistory } from "@/components/SharingHistory";

interface Credential {
  id: string;
  type: string;
  title: string;
  issuer: string;
  issued_date: string;
  expiry_date: string | null;
  description: string | null;
  verified: boolean | null;
  file_url: string | null;
  created_at: string;
}

export default function CredentialDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [credential, setCredential] = useState<Credential | null>(null);
  const [loading, setLoading] = useState(true);
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    fetchCredential();
  }, [id]);

  const fetchCredential = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigate("/auth");
        return;
      }

      const { data, error } = await supabase
        .from("credentials")
        .select("*")
        .eq("id", id)
        .eq("user_id", user.id)
        .single();

      if (error) throw error;
      setCredential(data);
    } catch (error: any) {
      toast.error("Failed to load credential");
      navigate("/");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <p className="text-center text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!credential) return null;

  const isExpired = credential.expiry_date && new Date(credential.expiry_date) < new Date();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <Navbar />
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Button
          variant="ghost"
          onClick={() => navigate("/")}
          className="mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>

        <Card className="backdrop-blur-sm bg-card/95 border-primary/10 shadow-elegant">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="capitalize">
                    {credential.type}
                  </Badge>
                  {credential.verified && (
                    <Badge className="bg-accent/20 text-accent border-accent/30">
                      <Shield className="mr-1 h-3 w-3" />
                      Verified
                    </Badge>
                  )}
                  {isExpired && (
                    <Badge variant="destructive">Expired</Badge>
                  )}
                </div>
                <CardTitle className="text-3xl">{credential.title}</CardTitle>
                <CardDescription className="text-base">
                  Issued by {credential.issuer}
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex items-start gap-3">
                <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Issued Date</p>
                  <p className="text-sm text-muted-foreground">
                    {new Date(credential.issued_date).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {credential.expiry_date && (
                <div className="flex items-start gap-3">
                  <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">Expiry Date</p>
                    <p className={`text-sm ${isExpired ? 'text-destructive' : 'text-muted-foreground'}`}>
                      {new Date(credential.expiry_date).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-3">
                <Building className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Issuing Authority</p>
                  <p className="text-sm text-muted-foreground">{credential.issuer}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <FileText className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Credential Type</p>
                  <p className="text-sm text-muted-foreground capitalize">{credential.type}</p>
                </div>
              </div>
            </div>

            {credential.description && (
              <>
                <Separator />
                <div>
                  <p className="text-sm font-medium mb-2">Description</p>
                  <p className="text-sm text-muted-foreground">{credential.description}</p>
                </div>
              </>
            )}

            {credential.file_url && (
              <>
                <Separator />
                <div>
                  <p className="text-sm font-medium mb-2">Attached Document</p>
                  <a
                    href={credential.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary hover:underline"
                  >
                    View Document
                  </a>
                </div>
              </>
            )}

            <Separator />

            <div className="flex gap-3">
              <Button
                onClick={() => setShowShareDialog(true)}
                className="flex-1"
              >
                <Share2 className="mr-2 h-4 w-4" />
                Share Credential
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowHistory(true)}
              >
                <History className="mr-2 h-4 w-4" />
                History
              </Button>
            </div>
          </CardContent>
        </Card>

        {showHistory && (
          <SharingHistory
            credentialId={credential.id}
            onClose={() => setShowHistory(false)}
          />
        )}
      </div>

      <ShareCredentialDialog
        credential={credential}
        open={showShareDialog}
        onOpenChange={setShowShareDialog}
      />
    </div>
  );
}
