import { GoogleGenAI, Type } from "@google/genai";
import { Role, TaskCategory, OffboardingTask, TaskStatus } from '../types';

const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
};

export const generateSmartChecklist = async (
  role: Role,
  department: string,
  exitDate: string
): Promise<OffboardingTask[]> => {
  const ai = getAiClient();
  
  // Fallback structure if no API key
  if (!ai) {
    console.warn("No API key found. Using static fallback.");
    return [];
  }

  const prompt = `
    Generate a strict, security-focused offboarding checklist for an employee with the role "${role}" in the "${department}" department.
    The company is a tech startup with high security requirements.
    
    Include specific tasks for:
    1. Revoking access to likely tools (e.g., specific to the role).
    2. Physical asset recovery.
    3. Knowledge transfer.
    4. Finance/Payroll closure.
    
    Mark items that pose a high security risk (like admin access or API keys) as critical.
    Assign a reasonable owner (e.g., "IT", "Manager", "Finance", "HR") to each task.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: "Actionable task title" },
              category: { type: Type.STRING, enum: Object.values(TaskCategory) },
              assignedTo: { type: Type.STRING, description: "Department or Role responsible" },
              critical: { type: Type.BOOLEAN, description: "Is this a high security risk if missed?" }
            },
            required: ["title", "category", "assignedTo", "critical"]
          }
        }
      }
    });

    const rawTasks = JSON.parse(response.text || "[]");
    
    // Map to our internal type with IDs
    return rawTasks.map((t: any, index: number) => ({
      id: `gen-${Date.now()}-${index}`,
      title: t.title,
      category: t.category as TaskCategory,
      assignedTo: t.assignedTo,
      dueDate: exitDate, // Default due date is exit date
      status: TaskStatus.PENDING,
      critical: t.critical,
    }));

  } catch (error) {
    console.error("Gemini generation failed:", error);
    return [];
  }
};

export const analyzeRisk = async (tasks: OffboardingTask[]): Promise<string> => {
   const ai = getAiClient();
   if (!ai) return "Risk analysis unavailable (No API Key).";

   const completed = tasks.filter(t => t.status === TaskStatus.COMPLETED).length;
   const total = tasks.length;
   const remainingCritical = tasks.filter(t => t.status !== TaskStatus.COMPLETED && t.critical).map(t => t.title);

   const prompt = `
     Analyze the current offboarding status.
     Progress: ${completed}/${total} tasks.
     Remaining Critical Tasks: ${remainingCritical.join(', ')}.
     
     Provide a 1-sentence summary of the security risk level (Low, Medium, High) and the most urgent action required.
   `;

   try {
     const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt
     });
     return response.text;
   } catch (e) {
     return "Unable to calculate risk score.";
   }
};