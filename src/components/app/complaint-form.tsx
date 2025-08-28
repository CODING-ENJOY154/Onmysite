'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Bot } from 'lucide-react';

interface ComplaintFormProps {
  onSubmit: (complaintText: string) => void;
  isLoading: boolean;
}

export default function ComplaintForm({ onSubmit, isLoading }: ComplaintFormProps) {
  const [complaint, setComplaint] = useState('I am very disappointed with my recent order. The product arrived damaged and customer service has been unhelpful.');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(complaint);
  };

  return (
    <Card className="bg-card/80 backdrop-blur-sm shadow-lg">
      <CardHeader>
        <CardTitle className="font-headline text-2xl flex items-center gap-2">
          <Bot className="w-6 h-6 text-primary" />
          Analyze a Complaint
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid w-full gap-1.5">
            <Label htmlFor="complaint">Customer Complaint Text</Label>
            <Textarea
              id="complaint"
              placeholder="e.g., I am very disappointed with my recent order. The product arrived damaged and customer service has been unhelpful."
              value={complaint}
              onChange={(e) => setComplaint(e.target.value)}
              rows={6}
              disabled={isLoading}
              className="bg-background"
            />
          </div>
          <Button type="submit" disabled={isLoading || !complaint.trim()} className="w-full bg-accent hover:bg-accent/90">
            {isLoading ? 'Analyzing...' : 'Generate Responses'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
