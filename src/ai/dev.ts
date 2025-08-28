import { config } from 'dotenv';
config();

import '@/ai/flows/analyze-customer-complaint.ts';
import '@/ai/flows/generate-customer-response.ts';
import '@/ai/flows/translate-customer-response.ts';