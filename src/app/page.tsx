'use client';

import { useState } from 'react';
import type { AnalyzeCustomerComplaintOutput } from '@/ai/flows/analyze-customer-complaint';
import type { GenerateCustomerResponseOutput } from '@/ai/flows/generate-customer-response';
import { handleComplaint, handleTranslation } from '@/app/actions';
import ComplaintForm from '@/components/app/complaint-form';
import AnalysisDisplay from '@/components/app/analysis-display';
import ResponseSection from '@/components/app/response-section';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';

export interface ToneResponse {
  formal: GenerateCustomerResponseOutput;
  casual: GenerateCustomerResponseOutput;
  empathetic: GenerateCustomerResponseOutput;
}

export default function Home() {
  const [analysis, setAnalysis] = useState<AnalyzeCustomerComplaintOutput | null>(null);
  const [responses, setResponses] = useState<ToneResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onComplaintSubmit = async (complaintText: string) => {
    if (!complaintText) return;
    setIsLoading(true);
    setError(null);
    setAnalysis(null);
    setResponses(null);

    try {
      const result = await handleComplaint(complaintText);
      if (result.error) {
        throw new Error(result.error);
      }
      setAnalysis(result.analysis || null);
      setResponses(result.responses || null);
    } catch (e: any) {
      setError(e.message || 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="container mx-auto px-4 py-8 md:py-12">
      <header className="text-center mb-12">
        <h1 className="font-headline text-4xl md:text-5xl font-bold text-primary">
          Global Support Genius
        </h1>
        <p className="text-lg md:text-xl text-foreground/80 mt-2 max-w-3xl mx-auto">
          Intelligent, culturally-aware customer support, powered by AI.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 lg:gap-12">
        <div className="space-y-8">
          <ComplaintForm onSubmit={onComplaintSubmit} isLoading={isLoading} />
          {isLoading && !analysis && (
            <div className="space-y-4">
              <Skeleton className="h-48 w-full rounded-lg" />
              <Skeleton className="h-64 w-full rounded-lg" />
            </div>
          )}
          {error && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          {analysis && <AnalysisDisplay analysis={analysis} />}
        </div>
        
        <div className="mt-8 lg:mt-0">
          {isLoading && !responses && (
            <div className="space-y-4">
              <Skeleton className="h-[550px] w-full rounded-lg" />
            </div>
          )}
          {responses && analysis && (
            <ResponseSection
              responses={responses}
              analysis={analysis}
              handleTranslation={handleTranslation}
            />
          )}
        </div>
      </div>
    </main>
  );
}
