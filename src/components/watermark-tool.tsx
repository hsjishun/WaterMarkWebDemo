"use client";

import React, { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Copy, Check, Droplets, RotateCcw, Sparkles, FileText } from "lucide-react";
import { embedHiddenTextWatermark } from "@/ai/flows/embed-hidden-text-watermark";
import { cn } from "@/lib/utils";

const DEMO_TEXTS = [
  "In the world of professional content creation, the risk of unauthorized distribution is constant. Using AquaMark allows creators to maintain an invisible trace of ownership within their documents without distracting the reader or compromising the aesthetic of the typography.",
  "Sensitive internal communications require an additional layer of security. By watermarking internal reports, organizations can trace the source of potential leaks back to the specific version shared with an individual, even if the text is copied manually into a new document.",
  "Project Stealth is moving into its final phase. The hardware prototypes are ready for stress testing in the subterranean labs. All team members must report to their stations by 08:00 UTC for the synchronization event."
];

export function WatermarkTool() {
  const [inputText, setInputText] = useState("");
  const [outputItems, setOutputItems] = useState<{ id: number; text: string; date: Date } | null>(null);
  const [isCopied, setIsCopied] = useState(false);
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const handleWatermark = async () => {
    if (!inputText.trim()) {
      toast({
        title: "Input required",
        description: "Please enter some text to watermark.",
        variant: "destructive",
      });
      return;
    }

    startTransition(async () => {
      try {
        const result = await embedHiddenTextWatermark({ originalText: inputText });
        setOutputItems({
          id: Date.now(),
          text: result.watermarkedText,
          date: new Date(),
        });
        toast({
          title: "Success",
          description: "Invisible watermark embedded successfully.",
        });
      } catch (error: any) {
        // Capture specific failure type from error object if available
        const errorMessage = error?.message || "An unexpected error occurred while embedding the watermark.";
        toast({
          title: "Watermarking Failed",
          description: errorMessage,
          variant: "destructive",
        });
      }
    });
  };

  const handleCopy = () => {
    if (!outputItems) return;
    navigator.clipboard.writeText(outputItems.text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
    toast({
      title: "Copied",
      description: "Watermarked text copied to clipboard.",
    });
  };

  const loadDemo = () => {
    const randomDemo = DEMO_TEXTS[Math.floor(Math.random() * DEMO_TEXTS.length)];
    setInputText(randomDemo);
    toast({
      title: "Demo Loaded",
      description: "Sample text has been added to the input field.",
    });
  };

  const reset = () => {
    setInputText("");
    setOutputItems(null);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
      {/* Left Column: Input */}
      <Card className="bg-card/30 border-white/5 overflow-hidden group">
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <div>
            <CardTitle className="flex items-center gap-2 text-primary">
              <FileText className="w-5 h-5 text-accent" />
              Original Text
            </CardTitle>
            <CardDescription>Enter the text you want to secure</CardDescription>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={loadDemo} 
              className="text-xs h-8 border-white/10 hover:bg-white/5"
            >
              Load Demo
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={reset} 
              className="h-8 w-8 text-muted-foreground hover:text-destructive"
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative">
            <Textarea
              placeholder="Paste your content here..."
              className="min-h-[350px] bg-background/50 border-white/10 focus-visible:ring-accent resize-none p-6 text-base leading-relaxed"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
            />
          </div>
          <Button
            onClick={handleWatermark}
            disabled={isPending || !inputText.trim()}
            className="w-full bg-primary hover:bg-primary/80 text-primary-foreground font-semibold h-12 gap-2 text-base transition-all active:scale-[0.98]"
          >
            {isPending ? (
              <>
                <div className="flex gap-1 h-4 items-center">
                  <span className="w-1 bg-accent rounded-full animate-wave-bar" style={{ animationDelay: '0ms' }}></span>
                  <span className="w-1 bg-accent rounded-full animate-wave-bar" style={{ animationDelay: '150ms' }}></span>
                  <span className="w-1 bg-accent rounded-full animate-wave-bar" style={{ animationDelay: '300ms' }}></span>
                </div>
                Embedding Watermark...
              </>
            ) : (
              <>
                <Droplets className="w-5 h-5" />
                Watermark Text
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Right Column: Output */}
      <Card className={cn(
        "bg-card/30 border-white/5 relative min-h-[500px] flex flex-col transition-all duration-500",
        isPending && "watermark-glow"
      )}>
        {/* Loading Overlay */}
        {isPending && (
          <div className="absolute inset-0 z-10 bg-background/40 backdrop-blur-[2px] rounded-lg flex flex-col items-center justify-center pointer-events-none overflow-hidden">
            <div className="absolute inset-x-0 h-24 bg-gradient-to-b from-transparent via-accent/20 to-transparent animate-scan"></div>
            <Sparkles className="w-12 h-12 text-accent animate-pulse mb-4" />
            <p className="text-accent font-medium tracking-widest text-sm uppercase">Processing</p>
          </div>
        )}

        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-primary">
                <ShieldCheck className="w-5 h-5 text-accent" />
                Watermarked Text
              </CardTitle>
              <CardDescription>Imperceptible trace embedded</CardDescription>
            </div>
            {outputItems && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopy}
                className={cn(
                  "h-8 gap-2 transition-all",
                  isCopied ? "bg-accent/20 border-accent/50 text-accent" : "border-white/10"
                )}
              >
                {isCopied ? (
                  <>
                    <Check className="h-4 w-4" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    Copy Text
                  </>
                )}
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col">
          {!outputItems ? (
            <div className="flex-1 border-2 border-dashed border-white/5 rounded-lg flex flex-col items-center justify-center p-12 text-center opacity-40">
              <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
                <Droplets className="w-8 h-8 text-primary" />
              </div>
              <p className="max-w-[240px] text-sm text-muted-foreground italic">
                The watermarked result will appear here after processing.
              </p>
            </div>
          ) : (
            <div className="flex-1 bg-background/20 rounded-lg p-6 font-normal text-base leading-relaxed text-foreground select-all border border-white/5 whitespace-pre-wrap">
              {outputItems.text}
              <div className="mt-8 pt-4 border-t border-white/5 flex justify-between items-center text-[10px] text-muted-foreground font-code uppercase tracking-widest">
                <span>Verification: PERSISTENT</span>
                <span>ID: {outputItems.id}</span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function ShieldCheck(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}
