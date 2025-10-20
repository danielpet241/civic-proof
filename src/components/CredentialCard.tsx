import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { GraduationCap, Heart, User, Briefcase, FileText, CheckCircle2, Clock } from "lucide-react";
import { format } from "date-fns";
import { useNavigate } from "react-router-dom";

interface CredentialCardProps {
  credential: {
    id: string;
    type: string;
    title: string;
    issuer: string;
    issued_date: string;
    expiry_date?: string;
    verified: boolean;
  };
  onClick?: () => void;
}

const iconMap = {
  education: GraduationCap,
  health: Heart,
  identity: User,
  employment: Briefcase,
  other: FileText,
};

const CredentialCard = ({ credential, onClick }: CredentialCardProps) => {
  const navigate = useNavigate();
  const Icon = iconMap[credential.type as keyof typeof iconMap] || FileText;
  const isExpired = credential.expiry_date && new Date(credential.expiry_date) < new Date();

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      navigate(`/credentials/${credential.id}`);
    }
  };

  return (
    <Card 
      className="hover:shadow-soft transition-shadow cursor-pointer bg-gradient-card"
      onClick={handleClick}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <Icon className="w-6 h-6 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg">{credential.title}</CardTitle>
              <CardDescription className="text-sm">{credential.issuer}</CardDescription>
            </div>
          </div>
          {credential.verified && (
            <CheckCircle2 className="w-5 h-5 text-success" />
          )}
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex items-center justify-between">
          <div className="flex gap-2">
            <Badge variant="secondary" className="capitalize">
              {credential.type}
            </Badge>
            {isExpired && (
              <Badge variant="destructive" className="gap-1">
                <Clock className="w-3 h-3" />
                Expired
              </Badge>
            )}
          </div>
          <span className="text-xs text-muted-foreground">
            {format(new Date(credential.issued_date), 'MMM yyyy')}
          </span>
        </div>
      </CardContent>
    </Card>
  );
};

export default CredentialCard;
