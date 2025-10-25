"use client";

import { useState, useCallback, useEffect } from "react";
import * as pdfjsLib from "pdfjs-dist";
import { useUserPreferences } from "@/lib/store";
import { FileDropzone } from "@/components/file-dropzone";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Download, FileText, Loader2, X } from "lucide-react";
import { formatBytes } from "@/lib/utils";
import { useToast } from "@/components/ui/use-toast";
import Image from "next/image";

// Set worker source for pdfjs
pdfjsLib.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

type ConvertedImage = {
  dataUrl: string;
  name: string;
  size: number;
};

export default function PdfToImagePage() {
  const { toast } = useToast();
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [convertedImages, setConvertedImages] = useState<ConvertedImage[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const { quality, setQuality, setLastUsedTool } = useUserPreferences((state) => ({ ...state.pdfToImage, setLastUsedTool: state.setLastUsedTool }));
  
  useEffect(() => {
    setLastUsedTool('/pdf-to-image');
  }, [setLastUsedTool]);

  const handleFileAdded = useCallback((files: File[]) => {
    const file = files[0];
    if (file && file.type === "application/pdf") {
      setOriginalFile(file);
      setConvertedImages([]);
    } else {
      toast({
        variant: "destructive",
        title: "Invalid File",
        description: "Please upload a valid PDF file.",
      });
    }
  }, [toast]);

  const handleConvert = useCallback(async () => {
    if (!originalFile) return;

    setIsProcessing(true);
    setConvertedImages([]);

    try {
      const arrayBuffer = await originalFile.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const images: ConvertedImage[] = [];

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 2 }); // Use higher scale for better quality
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");
        canvas.height = viewport.height;
        canvas.width = viewport.width;

        if(context) {
          await page.render({ canvasContext: context, viewport: viewport }).promise;
          const dataUrl = canvas.toDataURL("image/jpeg", quality / 100);
          const blob = await(await fetch(dataUrl)).blob();
          images.push({
            dataUrl,
            name: `${originalFile.name.replace('.pdf', '')}-page-${i}.jpg`,
            size: blob.size,
          });
        }
      }
      setConvertedImages(images);
      toast({
        title: "Conversion Successful",
        description: `Converted ${pdf.numPages} pages to images.`,
      });
    } catch (error) {
      console.error("PDF conversion failed:", error);
      toast({
        variant: "destructive",
        title: "Conversion Failed",
        description: "Something went wrong while converting the PDF. Please try again.",
      });
    } finally {
      setIsProcessing(false);
    }
  }, [originalFile, quality, toast]);

  const reset = () => {
    setOriginalFile(null);
    setConvertedImages([]);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">PDF to Image Converter</h1>
        <p className="text-muted-foreground">
          Convert each page of your PDF into a high-quality JPG image.
        </p>
      </div>

      {!originalFile ? (
        <FileDropzone
          onFilesAdded={handleFileAdded}
          accept={{ "application/pdf": [".pdf"] }}
          multiple={false}
          label="Upload a PDF to convert"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-1">
                <Card>
                <CardHeader>
                    <CardTitle>File & Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex items-center justify-between rounded-lg border bg-card p-4">
                    <div className="flex items-center gap-3 overflow-hidden">
                        <FileText className="h-6 w-6 flex-shrink-0" />
                        <div className="flex-grow overflow-hidden">
                            <p className="font-medium truncate">{originalFile.name}</p>
                            <p className="text-sm text-muted-foreground">{formatBytes(originalFile.size)}</p>
                        </div>
                    </div>
                    <Button onClick={reset} variant="ghost" size="icon">
                        <X className="h-4 w-4" />
                        <span className="sr-only">Remove file</span>
                    </Button>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="quality">Image Quality ({quality}%)</Label>
                        <Slider
                        id="quality"
                        min={10}
                        max={100}
                        step={5}
                        value={[quality]}
                        onValueChange={(value) => setQuality(value[0])}
                        />
                    </div>

                    <Button
                    onClick={handleConvert}
                    disabled={isProcessing}
                    className="w-full"
                    size="lg"
                    >
                    {isProcessing ? (
                        <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Converting...
                        </>
                    ) : (
                        "Convert to Images"
                    )}
                    </Button>
                </CardContent>
                </Card>
            </div>
          <div className="md:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Converted Images</CardTitle>
                <CardDescription>
                  {convertedImages.length > 0 ? `Showing ${convertedImages.length} converted images. Download them individually.` : 'Your converted images will appear here.'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {convertedImages.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {convertedImages.map((image, index) => (
                      <div key={index} className="space-y-2">
                        <div className="aspect-w-1 aspect-h-1 w-full overflow-hidden rounded-md border">
                            <Image
                                src={image.dataUrl}
                                alt={image.name}
                                width={300}
                                height={400}
                                className="object-contain w-full h-full bg-muted"
                            />
                        </div>
                        <div className="flex items-center justify-between">
                            <p className="text-xs text-muted-foreground truncate">{formatBytes(image.size)}</p>
                            <Button asChild size="sm" variant="outline">
                            <a
                                href={image.dataUrl}
                                download={image.name}
                            >
                                <Download className="mr-1.5 h-3 w-3" /> Download
                            </a>
                            </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg">
                    <p className="text-muted-foreground">
                      {isProcessing ? 'Processing your PDF...' : 'No images converted yet.'}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
