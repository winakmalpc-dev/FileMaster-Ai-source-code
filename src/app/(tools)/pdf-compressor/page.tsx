"use client";

import { useState, useCallback, useEffect } from "react";
import { useUserPreferences } from "@/lib/store";
import { FileDropzone } from "@/components/file-dropzone";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, FileText, Loader2, X } from "lucide-react";
import { formatBytes } from "@/lib/utils";
import { useToast } from "@/components/ui/use-toast";
import { PDFDocument } from "pdf-lib";

type ProcessedPdf = {
  blob: Blob;
  name: string;
  size: number;
};

export default function PdfCompressorPage() {
  const { toast } = useToast();
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [processedPdf, setProcessedPdf] = useState<ProcessedPdf | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const { setLastUsedTool } = useUserPreferences();

  useEffect(() => {
    setLastUsedTool('/pdf-compressor');
  }, [setLastUsedTool]);

  const handleFileAdded = useCallback((files: File[]) => {
    const file = files[0];
    if (file && file.type === "application/pdf") {
      setOriginalFile(file);
      setProcessedPdf(null);
    } else {
      toast({
        variant: "destructive",
        title: "Invalid File",
        description: "Please upload a valid PDF file.",
      });
    }
  }, [toast]);

  const handleCompress = useCallback(async () => {
    if (!originalFile) return;

    setIsProcessing(true);
    try {
      const arrayBuffer = await originalFile.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer, {
        // Some PDFs have issues with metadata, so we can ignore it.
        updateMetadata: false,
      });

      // Re-saving the document with pdf-lib can often reduce file size
      // by removing redundant objects and applying standard compression.
      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: "application/pdf" });

      setProcessedPdf({
        blob,
        name: `compressed-${originalFile.name}`,
        size: blob.size,
      });
    } catch (error) {
      console.error("PDF compression error:", error);
      toast({
        variant: "destructive",
        title: "Compression Failed",
        description: "There was an error processing your PDF file.",
      });
    } finally {
      setIsProcessing(false);
    }
  }, [originalFile, toast]);

  const reset = () => {
    setOriginalFile(null);
    setProcessedPdf(null);
  };

  const handleDownload = () => {
    if (!processedPdf) return;
    const url = URL.createObjectURL(processedPdf.blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = processedPdf.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">PDF Compressor</h1>
        <p className="text-muted-foreground">
          Reduce the file size of your PDFs securely in your browser.
        </p>
      </div>

      {!originalFile ? (
        <FileDropzone
          onFilesAdded={handleFileAdded}
          accept={{ "application/pdf": [".pdf"] }}
          multiple={false}
        />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>File Ready for Compression</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between rounded-lg border bg-card p-4">
              <div className="flex items-center gap-4">
                <FileText className="h-8 w-8 text-muted-foreground" />
                <div>
                  <p className="font-medium">{originalFile.name}</p>
                  <p className="text-sm text-muted-foreground">
                    Original Size: {formatBytes(originalFile.size)}
                  </p>
                </div>
              </div>
              <Button onClick={reset} variant="ghost" size="icon">
                <X className="h-4 w-4" />
                <span className="sr-only">Remove file</span>
              </Button>
            </div>

            <Button
              onClick={handleCompress}
              disabled={isProcessing}
              className="w-full"
              size="lg"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Compressing...
                </>
              ) : (
                "Compress PDF"
              )}
            </Button>

            {processedPdf && (
              <div className="flex items-center justify-between rounded-lg border border-green-500/50 bg-green-500/10 p-4">
                <div className="flex items-center gap-4">
                  <FileText className="h-8 w-8 text-green-500" />
                  <div>
                    <p className="font-medium text-green-700 dark:text-green-400">Compression Complete</p>
                    <p className="text-sm">
                      New Size: {formatBytes(processedPdf.size)}
                      <span className="ml-2 text-green-600 dark:text-green-500">
                        ({(
                          (1 - processedPdf.size / originalFile.size) *
                          100
                        ).toFixed(1)}% smaller)
                      </span>
                    </p>
                  </div>
                </div>
                <Button onClick={handleDownload} size="sm">
                  <Download className="mr-2 h-4 w-4" /> Download
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
