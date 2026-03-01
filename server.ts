import express from 'express';
import { createServer as createViteServer } from 'vite';
import { OpenAI } from 'openai';
import { z } from 'zod';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { v4 as uuidv4 } from 'uuid';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Rate limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per `window` (here, per 15 minutes)
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/', apiLimiter);

// OpenAI setup
let openai: OpenAI | null = null;
function getOpenAI() {
  if (!openai) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY environment variable is required');
    }
    openai = new OpenAI({ apiKey });
  }
  return openai;
}

const GenerateRequestSchema = z.object({
  requirement: z.string().min(10, "Requirement must be at least 10 characters long."),
});

const TestCaseSchema = z.object({
  id: z.string(),
  title: z.string(),
  preconditions: z.string(),
  steps: z.array(z.string()),
  expectedResult: z.string(),
  priority: z.enum(['High', 'Medium', 'Low']),
  testType: z.enum(['Functional', 'Negative', 'Edge', 'Security', 'Performance', 'Usability', 'Other']),
});

const GenerateResponseSchema = z.object({
  testCases: z.array(TestCaseSchema),
});

app.post('/api/generate-testcases', async (req, res) => {
  try {
    const { requirement } = GenerateRequestSchema.parse(req.body);
    const ai = getOpenAI();

    const prompt = `You are a senior QA engineer with 20 years of experience. Generate detailed software test cases for the following requirement.
    
Requirement:
${requirement}

Generate positive test cases, negative test cases, edge cases, boundary conditions, and security test cases where applicable.
Return the result as a JSON object with a "testCases" array. Each test case must have the following fields:
- id (string, e.g., "TC-001")
- title (string)
- preconditions (string)
- steps (array of strings)
- expectedResult (string)
- priority ("High", "Medium", or "Low")
- testType ("Functional", "Negative", "Edge", "Security", "Performance", "Usability", or "Other")

Ensure the JSON is valid and matches this structure exactly.`;

    const response = await ai.chat.completions.create({
      model: 'gpt-5-nano',
      messages: [
        { role: 'system', content: 'You are a helpful assistant that outputs JSON.' },
        { role: 'user', content: prompt }
      ],
      response_format: { type: 'json_object' },
      temperature: 1.0,
    });

    const content = response.choices[0].message.content;
    if (!content) {
      throw new Error("No content returned from OpenAI");
    }

    const parsedContent = JSON.parse(content);
    
    // Add unique IDs to each test case if they don't have one or just to be safe for React keys
    const testCasesWithIds = parsedContent.testCases.map((tc: any) => ({
      ...tc,
      uuid: uuidv4(),
    }));

    res.json({ testCases: testCasesWithIds });
  } catch (error: any) {
    console.error('Error generating test cases:', error);
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.issues[0].message });
    } else {
      res.status(500).json({ error: error.message || 'Failed to generate test cases' });
    }
  }
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    app.use(express.static('dist'));
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
