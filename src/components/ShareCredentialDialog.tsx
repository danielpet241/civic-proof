import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Share2 } from "lucide-react";

interface ShareCredentialDialogProps {
  credential: {
    id: string;
    title: string;
    issuer: string;
    issued_date: string;
    expiry_date: string | null;
    description: string | null;
    type: string;
  };
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ShareCredentialDialog({ credential, open, onOpenChange }: ShareCredentialDialogProps) {
  const [recipient, setRecipient] = useState("");
  const [selectedFields, setSelectedFields] = useState({
    title: true,
    issuer: true,
    issued_date: true,
    expiry_date: true,
    description: false,
    type: true,
  });
  const [isSharing, setIsSharing] = useState(false);

  const handleShare = async () => {
    if (!recipient.trim()) {
      toast.error("Please enter a recipient");
      return;
    }

    const fieldsToShare = Object.entries(selectedFields)
      .filter(([_, selected]) => selected)
      .map(([field]) => field);

    if (fieldsToShare.length === 0) {
      toast.error("Please select at least one field to share");
      return;
    }

    setIsSharing(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const { error } = await supabase
        .from("sharing_logs")
        .insert({
          user_id: user.id,
          credential_id: credential.id,
          shared_with: recipient,
          fields_shared: fieldsToShare,
        });

      if (error) throw error;

      toast.success(`Credential shared successfully with ${recipient}`);
      setRecipient("");
      setSelectedFields({
        title: true,
        issuer: true,
        issued_date: true,
        expiry_date: true,
        description: false,
        type: true,
      });
      onOpenChange(false);
    } catch (error: any) {
      toast.error("Failed to share credential");
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Share Credential</DialogTitle>
          <DialogDescription>
            Select which information to share about "{credential.title}"
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="recipient">Recipient (Email or DID)</Label>
            <Input
              id="recipient"
              placeholder="recipient@example.com or did:example:123"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
            />
          </div>

          <div className="space-y-3">
            <Label>Select Fields to Share</Label>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="title"
                  checked={selectedFields.title}
                  onCheckedChange={(checked) =>
                    setSelectedFields({ ...selectedFields, title: checked as boolean })
                  }
                />
                <label htmlFor="title" className="text-sm cursor-pointer">
                  Credential Title
                </label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="type"
                  checked={selectedFields.type}
                  onCheckedChange={(checked) =>
                    setSelectedFields({ ...selectedFields, type: checked as boolean })
                  }
                />
                <label htmlFor="type" className="text-sm cursor-pointer">
                  Credential Type
                </label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="issuer"
                  checked={selectedFields.issuer}
                  onCheckedChange={(checked) =>
                    setSelectedFields({ ...selectedFields, issuer: checked as boolean })
                  }
                />
                <label htmlFor="issuer" className="text-sm cursor-pointer">
                  Issuing Authority
                </label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="issued_date"
                  checked={selectedFields.issued_date}
                  onCheckedChange={(checked) =>
                    setSelectedFields({ ...selectedFields, issued_date: checked as boolean })
                  }
                />
                <label htmlFor="issued_date" className="text-sm cursor-pointer">
                  Issue Date
                </label>
              </div>

              {credential.expiry_date && (
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="expiry_date"
                    checked={selectedFields.expiry_date}
                    onCheckedChange={(checked) =>
                      setSelectedFields({ ...selectedFields, expiry_date: checked as boolean })
                    }
                  />
                  <label htmlFor="expiry_date" className="text-sm cursor-pointer">
                    Expiry Date
                  </label>
                </div>
              )}

              {credential.description && (
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="description"
                    checked={selectedFields.description}
                    onCheckedChange={(checked) =>
                      setSelectedFields({ ...selectedFields, description: checked as boolean })
                    }
                  />
                  <label htmlFor="description" className="text-sm cursor-pointer">
                    Description
                  </label>
                </div>
              )}
            </div>
          </div>

          <Button
            onClick={handleShare}
            disabled={isSharing}
            className="w-full"
          >
            <Share2 className="mr-2 h-4 w-4" />
            {isSharing ? "Sharing..." : "Share Credential"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
