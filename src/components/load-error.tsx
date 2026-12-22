import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center py-8 text-center">
      <AlertCircle className="size-8 text-destructive" />
      <p className="mt-3 font-medium text-foreground">მონაცემები ვერ ჩაიტვირთა</p>
      <p className="mt-1 text-sm text-muted-foreground">სცადეთ თავიდან ცოტა ხანში</p>
      <Button variant="outline" size="sm" className="mt-4" onClick={onRetry}>
        თავიდან ცდა
      </Button>
    </div>
  );
}
