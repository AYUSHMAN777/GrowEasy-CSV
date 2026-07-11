'use client';

import { Loader2, Sparkles } from 'lucide-react';

import { Card, CardContent } from '@/components/ui/card';

export function ImportLoadingOverlay() {
  return (
    <Card className="overflow-hidden border-primary/30 bg-card/80 backdrop-blur-sm">
      <CardContent className="flex flex-col items-center justify-center gap-4 py-16">
        <div className="relative">
          <div className="absolute inset-0 animate-ping rounded-full bg-primary/20" />
          <div className="relative flex size-16 items-center justify-center rounded-full bg-primary/10">
            <Loader2 className="size-8 animate-spin text-primary" />
          </div>
        </div>
        <div className="space-y-2 text-center">
          <div className="flex items-center justify-center gap-2">
            <Sparkles className="size-4 text-primary" />
            <p className="text-lg font-medium">Processing import...</p>
          </div>
          <p className="max-w-md text-sm text-muted-foreground">
            Uploading your CSV, parsing records, and mapping fields with AI. This may take a
            moment.
          </p>
        </div>
        <div className="flex gap-1">
          {[0, 1, 2].map((index) => (
            <span
              key={index}
              className="size-2 animate-bounce rounded-full bg-primary"
              style={{ animationDelay: `${index * 150}ms` }}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
