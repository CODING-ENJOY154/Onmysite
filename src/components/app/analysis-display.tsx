import type { AnalyzeCustomerComplaintOutput } from '@/ai/flows/analyze-customer-complaint';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Frown, Languages, Package, ScanSearch, Smile, Tag, FileText } from 'lucide-react';

interface AnalysisDisplayProps {
  analysis: AnalyzeCustomerComplaintOutput;
}

export default function AnalysisDisplay({ analysis }: AnalysisDisplayProps) {
  const getUrgencyVariant = (level: string): "destructive" | "secondary" | "outline" => {
    switch (level.toLowerCase()) {
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      default: return 'outline';
    }
  }

  return (
    <Card className="bg-card/80 backdrop-blur-sm shadow-lg">
      <CardHeader>
        <CardTitle className="font-headline text-2xl flex items-center gap-2">
          <ScanSearch className="w-6 h-6 text-primary" />
          Complaint Analysis
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6 text-sm">
        <div>
          <h3 className="font-semibold text-base mb-3 flex items-center gap-2"><Smile className="w-5 h-5" /> Sentiment</h3>
          <div className="grid grid-cols-2 gap-x-4 gap-y-3">
            <div>
              <p className="text-muted-foreground mb-1">Polarity</p>
              <div className="flex items-center gap-2">
                <Progress value={(analysis.sentiment.polarity + 1) * 50} />
                <span className="font-bold text-xs">{analysis.sentiment.polarity.toFixed(2)}</span>
              </div>
            </div>
            <div>
              <p className="text-muted-foreground mb-1">Emotion</p>
              <p className="font-semibold capitalize">{analysis.sentiment.emotion}</p>
            </div>
            <div>
              <p className="text-muted-foreground mb-1">Urgency</p>
              <Badge variant={getUrgencyVariant(analysis.sentiment.urgencyLevel)} className="capitalize">{analysis.sentiment.urgencyLevel}</Badge>
            </div>
            <div>
              <p className="text-muted-foreground mb-1">Escalation Risk</p>
              <div className="flex items-center gap-2">
                <Progress value={analysis.sentiment.escalationRisk * 100} />
                <span className="font-bold text-xs">{(analysis.sentiment.escalationRisk * 100).toFixed(0)}%</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t pt-6">
          <h3 className="font-semibold text-base mb-3 flex items-center gap-2"><Tag className="w-5 h-5" /> Issue Classification</h3>
          <div className="space-y-2">
            <div>
              <span className="text-muted-foreground">Primary:</span> 
              <Badge className="ml-2 capitalize">{analysis.issueClassification.primaryCategory.replace(/_/g, ' ')}</Badge>
            </div>
            {analysis.issueClassification.secondaryCategories.length > 0 &&
              <div className="flex items-start">
                <span className="text-muted-foreground shrink-0">Secondary:</span>
                <div className="ml-2 flex flex-wrap gap-1">
                  {analysis.issueClassification.secondaryCategories.map((cat, i) => <Badge key={i} variant="outline" className="capitalize">{cat.replace(/_/g, ' ')}</Badge>)}
                </div>
              </div>
            }
          </div>
        </div>

        <div className="border-t pt-6">
          <h3 className="font-semibold text-base mb-3 flex items-center gap-2"><FileText className="w-5 h-5" /> Extracted Entities</h3>
          <div className="space-y-2">
            <p><span className="text-muted-foreground">Order ID:</span> <span className="font-mono ml-2">{analysis.entitiesExtracted.orderId || 'N/A'}</span></p>
             <div className="flex items-start">
                <span className="text-muted-foreground shrink-0">Product Mentions:</span>
                <div className="ml-2 flex flex-wrap gap-1">
                  {analysis.entitiesExtracted.productMentions.length > 0 ? analysis.entitiesExtracted.productMentions.map((p, i) => (
                    <Badge key={i} variant="secondary"><Package className="w-3 h-3 mr-1"/>{p}</Badge>
                  )) : <span className="ml-2">None</span>}
                </div>
              </div>
            <div className="flex items-start">
              <span className="text-muted-foreground shrink-0">Sentiment Triggers:</span>
              <div className="ml-2 flex flex-wrap gap-1">
                {analysis.entitiesExtracted.sentimentTriggers.length > 0 ? analysis.entitiesExtracted.sentimentTriggers.map((t, i) => (
                  <Badge key={i} variant="destructive"><Frown className="w-3 h-3 mr-1"/>{t}</Badge>
                )) : <span className="ml-2">None</span>}
              </div>
            </div>
             <p>
                <span className="text-muted-foreground">Language Detected:</span>
                <Badge variant="outline" className="ml-2"><Languages className="w-3 h-3 mr-1"/>{analysis.languageDetected}</Badge>
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
