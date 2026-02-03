
import { GoogleGenAI } from "@google/genai";
import { Student, AttendanceRecord } from "../types";

export const getAttendanceInsights = async (students: Student[], records: AttendanceRecord[]) => {
  // Always use the named parameter and direct process.env.API_KEY as per guidelines.
  // We assume process.env.API_KEY is pre-configured and valid.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const prompt = `
    بيانات نظام إدارة الحضور الحالية:
    عدد الطلاب الإجمالي: ${students.length}
    قائمة الطلاب: ${students.map(s => s.name).join(', ')}
    عدد تسجيلات الحضور المسجلة: ${records.length}
    سجلات الحضور (آخر 20): ${records.slice(0, 20).map(r => `${r.studentName} حضر في ${new Date(r.timestamp).toLocaleString('ar-EG')}`).join('\n')}

    المطلوب:
    1. ملخص سريع للحضور.
    2. ملاحظات حول الطلاب الأكثر التزاماً.
    3. نصائح للمعلم لتحسين نسبة الالتزام.
    4. اجعل الإجابة بتنسيق Markdown جميل.
  `;

  try {
    // Using gemini-3-flash-preview for basic text analysis and summarization task.
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: "أنت مساعد ذكي لنظام إدارة الحضور، خبير في تحليل البيانات التعليمية وتقديم توصيات تربوية واضحة وموجزة باللغة العربية.",
      },
    });
    // Access the .text property directly (not as a function).
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "عذراً، لم نتمكن من جلب التحليلات الذكية حالياً. يرجى التأكد من اتصالك بالإنترنت والمحاولة لاحقاً.";
  }
};
