import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { ArrowRight, Image as ImageIcon, Scan, FileText, Sparkles, Files } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const tools = [
  {
    title: 'Image Resizer',
    description: 'Resize, crop, and adjust quality for standard images.',
    href: '/image-resizer',
    icon: <ImageIcon className="mb-4 h-12 w-12 text-accent" />,
  },
  {
    title: 'PAN Card Resizer',
    description: 'Quickly resize photos and signatures to official specs.',
    href: '/pan-resizer',
    icon: <Scan className="mb-4 h-12 w-12 text-accent" />,
  },
  {
    title: 'PDF Compressor',
    description: 'Reduce the file size of your PDF documents locally.',
    href: '/pdf-compressor',
    icon: <FileText className="mb-4 h-12 w-12 text-accent" />,
  },
    {
    title: 'PDF to Image',
    description: 'Convert each page of a PDF into a high-quality image.',
    href: '/pdf-to-image',
    icon: <Files className="mb-4 h-12 w-12 text-accent" />,
  },
  {
    title: 'File Optimizer',
    description: 'Get AI insights on lossless file compression.',
    href: '/file-optimizer',
    icon: <Sparkles className="mb-4 h-12 w-12 text-accent" />,
    badge: 'AI Powered'
  },
];

export default function Home() {
  return (
    <div className="container mx-auto px-4 py-12 sm:py-16 md:py-24">
      <section className="text-center">
        <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl md:text-6xl">
          FileMaster AI
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
          The ultimate toolkit for optimizing your images and documents. Fast, secure, and entirely in your browser.
        </p>
        <div className="mt-10 flex items-center justify-center gap-x-6">
          <Button asChild size="lg">
            <Link href="/image-resizer">Get Started</Link>
          </Button>
          <Button asChild variant="ghost" size="lg">
            <Link href="/file-optimizer">Try AI Optimizer <ArrowRight className="ml-2 h-4 w-4" /></Link>
          </Button>
        </div>
      </section>

      <section className="mt-20">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => (
            <Link href={tool.href} key={tool.title} className="group block">
              <Card className="h-full transform transition-all duration-300 ease-in-out group-hover:-translate-y-2 group-hover:shadow-xl">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    {tool.icon}
                    {tool.badge && <Badge variant="secondary">{tool.badge}</Badge>}
                  </div>
                  <CardTitle className="font-headline text-xl">{tool.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>{tool.description}</CardDescription>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
