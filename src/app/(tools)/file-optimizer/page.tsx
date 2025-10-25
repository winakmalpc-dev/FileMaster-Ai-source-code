"use client";

import { useState, useCallback, useEffect } from "react";
import { optimizeLosslessCompression, OptimizeLosslessCompressionOutput } from "@/ai/flows/optimize-lossless-compression";
import { useUserPreferences } from "@/lib/store";
import { FileDropzone } from "@/components/file-dropzone";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Sparkles, X, CheckCircle, Info } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";

const fileToDataUri = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
};

export default function FileOptimizerPage() {
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [analysisResult, setAnalysisResult] =
    useState<OptimizeLosslessCompressionOutput | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  const { setLastUsedTool } = useUserPreferences();

  useEffect(() => {
    setLastUsedTool('/file-optimizer');
  }, [setLastUsedTool]);

  const handleFileAdded = useCallback((files: File[]) => {
    const addedFile = files[0];
    if (addedFile && (addedFile.type.startsWith("image/") || addedFile.type === "application/pdf")) {
      setFile(addedFile);
      setAnalysisResult(null);
    } else {
      toast({
        variant: "destructive",
        title: "Invalid File",
        description: "Please upload a valid image or PDF file.",
      });
    }
  }, [toast]);

  const handleAnalyze = useCallback(async () => {
    if (!file) return;

    setIsAnalyzing(true);
    setAnalysisResult(null);

    try {
      const fileDataUri = await fileToDataUri(file);
      const result = await optimizeLosslessCompression({ fileDataUri });
      setAnalysisResult(result);
    } catch (error) {
      console.error("Analysis failed:", error);
      toast({
        variant: "destructive",
        title: "Analysis Failed",
        description: "Something went wrong while analyzing the file. Please try again.",
      });
    } finally {
      setIsAnalyzing(false);
    }
  }, [file, toast]);

  const reset = () => {
    setFile(null);
    setAnalysisResult(null);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Sparkles className="h-8 w-8 text-primary" />
          AI File Optimizer
        </h1>
        <p className="text-muted-foreground">
          Discover if your images and PDFs can be losslessly compressed without quality loss.
        </p>
      </div>

      {!file ? (
        <FileDropzone
          onFilesAdded={handleFileAdded}
          accept={{ "image/*": [], "application/pdf": [".pdf"] }}
          multiple={false}
          label="Upload an image or PDF for AI analysis"
        />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>File Analysis</CardTitle>
            <CardDescription>
              AI-powered insights into your file's optimization potential.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between rounded-lg border bg-card p-4">
              <p className="font-medium truncate pr-4">{file.name}</p>
              <Button onClick={reset} variant="ghost" size="icon">
                <X className="h-4 w-4" />
                <span className="sr-only">Remove file</span>
              </Button>
            </div>

            <Button
              onClick={handleAnalyze}
              disabled={isAnalyzing}
              className="w-full"
              size="lg"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Analyze File
                </>
              )}
            </Button>

            {analysisResult && (
              <Alert variant={analysisResult.isOptimizable ? "default" : "destructive"}>
                {analysisResult.isOptimizable ? (
                  <CheckCircle className="h-4 w-4" />
                ) : (
                  <Info className="h-4 w-4" />
                )}
                <AlertTitle>
                  {analysisResult.isOptimizable
                    ? "Optimization Found!"
                    : "Already Optimized"}
                </AlertTitle>
                <AlertDescription className="font-code">
                  {analysisResult.optimizationResult}
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
