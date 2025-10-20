import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { User, Session } from "@supabase/supabase-js";
import { Button } from "@/components/ui/button";
import { Plus, Loader2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import CredentialCard from "@/components/CredentialCard";
import { toast } from "sonner";

interface Credential {
  id: string;
  type: string;
  title: string;
  issuer: string;
  issued_date: string;
  expiry_date?: string;
  verified: boolean;
}

const Dashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
      }
    );

    // THEN check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (!session) {
        navigate("/auth");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  useEffect(() => {
    if (user) {
      fetchCredentials();
    }
  }, [user]);

  const fetchCredentials = async () => {
    try {
      const { data, error } = await supabase
        .from("credentials")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      
      setCredentials(data || []);
    } catch (error: any) {
      toast.error("Failed to load credentials");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar userEmail={user?.email} />
      
      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">My Credentials</h1>
            <p className="text-muted-foreground">
              Securely manage your verifiable credentials
            </p>
          </div>
          <Button onClick={() => navigate("/credentials/add")} className="gap-2">
            <Plus className="w-4 h-4" />
            Add Credential
          </Button>
        </div>

        {credentials.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <Plus className="w-10 h-10 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No credentials yet</h3>
            <p className="text-muted-foreground mb-6">
              Start by adding your first verifiable credential
            </p>
            <Button onClick={() => navigate("/credentials/add")}>
              Add Your First Credential
            </Button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {credentials.map((credential) => (
              <CredentialCard
                key={credential.id}
                credential={credential}
                onClick={() => navigate(`/credentials/${credential.id}`)}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
