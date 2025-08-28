'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Copy, Languages, MessageSquare, ThumbsUp, User, Wand2 } from 'lucide-react';
import { useToast } from "@/hooks/use-toast"
import type { ToneResponse } from '@/app/actions';
import type { AnalyzeCustomerComplaintOutput } from '@/ai/flows/analyze-customer-complaint';
import type { handleTranslation } from '@/app/actions';
import { Skeleton } from '../ui/skeleton';

interface ResponseSectionProps {
  responses: ToneResponse;
  analysis: AnalyzeCustomerComplaintOutput;
  handleTranslation: typeof handleTranslation;
}

const LANGUAGES = [
  { value: 'en-US', label: 'English (US)' },
  { value: 'es-ES', label: 'Spanish (Spain)' },
  { value: 'fr-FR', label: 'French (France)' },
  { value: 'de-DE', label: 'German' },
  { value: 'ja-JP', label: 'Japanese' },
  { value: 'zh-CN', label: 'Chinese (Simplified)' },
  { value: 'ru-RU', label: 'Russian' },
  { value: 'pt-BR', label: 'Portuguese (Brazil)' },
];

const TONES = [
  { value: 'empathetic', label: 'Empathetic', icon: <User className="w-4 h-4" /> },
  { value: 'formal', label: 'Formal', icon: <ThumbsUp className="w-4 h-4" /> },
  { value: 'casual', label: 'Casual', icon: <Wand2 className="w-4 h-4" /> },
];

export default function ResponseSection({ responses, analysis, handleTranslation }: ResponseSectionProps) {
  const { toast } = useToast();
  
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied to clipboard!",
      description: "Response text has been copied.",
    });
  };

  return (
    <Card className="bg-card/80 backdrop-blur-sm shadow-lg">
      <CardHeader>
        <CardTitle className="font-headline text-2xl flex items-center gap-2">
          <MessageSquare className="w-6 h-6 text-primary" />
          Generated Responses
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="empathetic" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            {TONES.map(tone => (
              <TabsTrigger key={tone.value} value={tone.value} className="flex gap-2 items-center">
                {tone.icon} {tone.label}
              </TabsTrigger>
            ))}
          </TabsList>
          {Object.entries(responses).map(([tone, response]) => (
            <TabsContent key={tone} value={tone} className="mt-6">
              <ResponseView 
                responseText={response.responseText} 
                originalLanguage={analysis.languageDetected}
                handleTranslation={handleTranslation}
                copyToClipboard={copyToClipboard}
              />
            </TabsContent>
          ))}
        </Tabs>
      </CardContent>
    </Card>
  );
}

interface ResponseViewProps {
  responseText: string;
  originalLanguage: string;
  handleTranslation: typeof handleTranslation;
  copyToClipboard: (text: string) => void;
}

function ResponseView({ responseText, originalLanguage, handleTranslation, copyToClipboard }: ResponseViewProps) {
  const [targetLanguage, setTargetLanguage] = useState<string>(originalLanguage);
  const [translatedText, setTranslatedText] = useState<string | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const { toast } = useToast();
  
  const onLanguageChange = async (lang: string) => {
    setTargetLanguage(lang);
    if (lang === originalLanguage) {
      setTranslatedText(null);
      return;
    }
    setIsTranslating(true);
    setTranslatedText(null);
    const result = await handleTranslation(responseText, lang);
    if (result.error) {
      toast({
        variant: "destructive",
        title: "Translation Failed",
        description: result.error,
      });
    } else {
      setTranslatedText(result.translation?.translatedText ?? null);
    }
    setIsTranslating(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="flex justify-between items-center mb-2">
            <h4 className="font-semibold">Original ({originalLanguage})</h4>
            <Button variant="ghost" size="icon" onClick={() => copyToClipboard(responseText)} aria-label="Copy original response">
              <Copy className="w-4 h-4" />
            </Button>
        </div>
        <div className="p-4 rounded-md border bg-muted/50 text-sm leading-relaxed max-h-48 overflow-y-auto">
          {responseText}
        </div>
      </div>

      <div className="space-y-2">
        <h4 className="font-semibold flex items-center gap-2"><Languages className="w-5 h-5"/>Translate</h4>
        <Select onValueChange={onLanguageChange} defaultValue={originalLanguage}>
          <SelectTrigger>
            <SelectValue placeholder="Select a language" />
          </SelectTrigger>
          <SelectContent>
            {LANGUAGES.map(lang => (
              <SelectItem key={lang.value} value={lang.value}>
                {lang.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      
      {isTranslating && <Skeleton className="h-32 w-full" />}
      
      {translatedText && (
        <div>
          <div className="flex justify-between items-center mb-2">
            <h4 className="font-semibold">Translated ({targetLanguage})</h4>
            <Button variant="ghost" size="icon" onClick={() => copyToClipboard(translatedText)} aria-label="Copy translated response">
              <Copy className="w-4 h-4" />
            </Button>
          </div>
          <div className="p-4 rounded-md border bg-accent/10 text-sm text-accent-foreground/90 leading-relaxed max-h-48 overflow-y-auto">
            {translatedText}
          </div>
        </div>
      )}
    </div>
  );
}
