import { UserRound } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface RecommendationCardProps {
  quote: string;
  author: string;
  title: string;
  avatarUrl?: string | null;
}

export function RecommendationCard({ quote, author, title, avatarUrl }: RecommendationCardProps) {
  const initials = author.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('');
  return (
    <Card className="h-full">
      <CardContent className="flex h-full flex-col p-6">
        <blockquote className="flex-1 text-lg leading-relaxed text-muted-foreground">&ldquo;{quote}&rdquo;</blockquote>
        <footer className="mt-6 flex items-center gap-3 border-t border-border pt-5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10 text-sm font-semibold text-primary" aria-label={avatarUrl ? `${author} profile picture` : `${author} initials`}>
            {avatarUrl ? <img src={avatarUrl} alt="" className="h-full w-full object-cover" /> : initials ? initials : <UserRound className="h-6 w-6" aria-hidden />}
          </div>
          <div>
            <p className="font-semibold font-headline">{author}</p>
            {title && <p className="text-sm text-muted-foreground">{title}</p>}
          </div>
        </footer>
      </CardContent>
    </Card>
  );
}
