import { complete } from '../adapters/groq.adapter.js';
import { ContractType, WorkArrangement, JobField, SeniorityLevel, SalaryPeriod } from '../types/enums.js';

export interface ParsedJobPosting {
  title?: string | null;
  description?: string | null;
  location?: { city?: string; country?: string } | null;
  salaryMin?: number | null;
  salaryMax?: number | null;
  currency?: string | null;
  salaryPeriod?: SalaryPeriod | null;
  contractType?: ContractType | null;
  workArrangement?: WorkArrangement | null;
  jobField?: JobField | null;
  seniorityLevel?: SeniorityLevel | null;
  benefits?: string | null;
  startDate?: string | null;
}

const PARSING_SYSTEM_PROMPT = `
You are an expert HR assistant. Your task is to extract structured job posting data from the provided text.
You must return the result as a valid JSON object matching the exact schema below.

If you are unsure about a field or if the information is missing from the text, return \`null\` for that field. Do not invent information.

Required JSON Schema:
{
  "title": "Job title string",
  "description": "Full job description text",
  "location": { "city": "City name", "country": "Country name" },
  "salaryMin": number (minimum salary),
  "salaryMax": number (maximum salary),
  "currency": "EUR" or "USD",
  "salaryPeriod": "Yearly" | "Monthly" | "Hourly",
  "contractType": "FullTime" | "PartTime" | "Internship" | "WorkingStudent" | "Contract",
  "workArrangement": "OnSite" | "Remote" | "Hybrid",
  "jobField": "IT" | "Marketing" | "HR" | "Consulting" | "ProductManagement" | "Finance" | "Sales" | "Design" | "Operations" | "Other",
  "seniorityLevel": "Internship" | "EntryLevel" | "Junior" | "MidLevel" | "Senior" | "Lead" | "Manager" | "Director" | "Other",
  "benefits": "Comma separated string of benefits",
  "startDate": "YYYY-MM-DD string"
}

Important instructions:
- Ensure the JSON is valid and contains NO markdown formatting like \`\`\`json. Return ONLY the raw JSON object.
- Map enum values EXACTLY as specified in the schema. If it doesn't clearly match, return null.
`;

export async function parseJobPostingFromText(text: string): Promise<ParsedJobPosting> {
  const truncatedText = text.substring(0, 15000);
  
  const result = await complete({
    system: PARSING_SYSTEM_PROMPT,
    user: truncatedText,
  });

  try {
    let content = result.content.trim();
    // In case the model still outputs markdown blocks
    if (content.startsWith('\`\`\`json')) {
      content = content.replace(/^\`\`\`json/i, '').replace(/\`\`\`$/i, '').trim();
    } else if (content.startsWith('\`\`\`')) {
      content = content.replace(/^\`\`\`/i, '').replace(/\`\`\`$/i, '').trim();
    }
    
    const parsedData = JSON.parse(content);
    return parsedData as ParsedJobPosting;
  } catch (error) {
    console.error('Error parsing LLM output:', error);
    throw new Error('Failed to parse job posting data from the document.');
  }
}
