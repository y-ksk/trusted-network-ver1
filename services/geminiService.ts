import { GoogleGenAI, Type } from "@google/genai";
import type { Professional, Project, MatchAnalysis } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  // This is a fallback for development. In a real environment, the key should be set.
  console.warn("Gemini API key not found. Please set the API_KEY environment variable.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        matchScore: {
            type: Type.INTEGER,
            description: "A score from 0 to 100 indicating how well the professional's skills and experience match the project requirements."
        },
        summary: {
            type: Type.STRING,
            description: "A brief, one-paragraph summary of the match analysis."
        },
        strengths: {
            type: Type.ARRAY,
            items: {
                type: Type.STRING
            },
            description: "A list of key strengths and reasons why the professional is a good fit."
        },
        potentialGaps: {
            type: Type.ARRAY,
            items: {
                type: Type.STRING
            },
            description: "A list of potential gaps or areas where the professional's profile could be stronger for this specific project."
        }
    },
    required: ["matchScore", "summary", "strengths", "potentialGaps"]
};

export const analyzeMatch = async (professional: Professional, project: Project): Promise<MatchAnalysis | null> => {
    if (!API_KEY) {
        console.error("Cannot analyze match without API key.");
        return null;
    }
    
    const professionalProfile = `
        Name: ${professional.name}
        Headline: ${professional.headline}
        Years of Experience: ${professional.experienceYears}
        Desired Workload: ${professional.commitment.type === 'weekly' ? '週' : '月'}${professional.commitment.hours}時間
        Bio: ${professional.bio}
        Skills: ${professional.skills.map(s => `${s.name} (${s.level})`).join(', ')}
        Work History: ${professional.workHistory.map(w => `${w.title} at ${w.company} (${w.startDate} to ${w.endDate})`).join('; ')}
        Education: ${professional.education.map(e => `${e.degree} in ${e.field} from ${e.school}`).join('; ')}
    `;

    const projectDescription = `
        Project Title: ${project.title}
        Company: ${project.company.name}
        Commitment: ${project.commitment.type === 'weekly' ? '週' : '月'}${project.commitment.hours}時間
        Duration: ${project.duration}
        Description: ${project.description}
        Required Skills: ${project.requiredSkills.map(s => `${s.name} (${s.level})`).join(', ')}
    `;

    const prompt = `
        Please act as an expert technical recruiter. Analyze the following professional's profile against the project description and provide a detailed match analysis.
        
        **Professional Profile:**
        ${professionalProfile}

        **Project Description:**
        ${projectDescription}

        Provide your analysis in the specified JSON format. The match score should be a realistic assessment of the fit. The summary should be concise. Strengths should highlight the most relevant skills and experiences. Potential gaps should identify any missing required skills or areas for clarification.
    `;
    
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: responseSchema,
            },
        });
        
        const jsonText = response.text.trim();
        const analysisResult: MatchAnalysis = JSON.parse(jsonText);
        
        return analysisResult;

    } catch (error) {
        console.error("Error analyzing match with Gemini API:", error);
        return null;
    }
};

export const generateScoutMessage = async (professional: Professional, project: Project): Promise<string> => {
    if (!API_KEY) {
        console.error("Cannot generate scout message without API key.");
        return "APIキーが設定されていません。";
    }

    const prompt = `あなたは経験豊富な採用担当者です。以下のプロジェクト情報とプロフェッショナル情報を元に、パーソナライズされた魅力的なスカウトメッセージを作成してください。

    **プロジェクト情報:**
    - 会社名: ${project.company.name}
    - プロジェクト名: ${project.title}
    - プロジェクト概要: ${project.description}
    - 必須スキル: ${project.requiredSkills.map(s => s.name).join(', ')}

    **プロフェッショナル情報:**
    - 氏名: ${professional.name}
    - 経歴ヘッドライン: ${professional.headline}
    - スキル: ${professional.skills.map(s => s.name).join(', ')}
    - 職務経歴の概要: ${professional.workHistory.map(w => `${w.title} at ${w.company}`).join('; ')}

    **作成するメッセージの要件:**
    - 宛名は「${professional.name}様」とします。
    - ${project.company.name}の採用担当者としての立場で記述します。
    - プロフェッショナルの経歴やスキルが、なぜこのプロジェクトに合っているのか、具体的なマッチングポイントを1〜2点挙げて記述してください。
    - 親しみやすく、かつ丁寧な言葉遣いをしてください。
    - 最後は、カジュアルな面談への誘いで締めくくります。
    - メッセージ全体は300字程度にまとめてください。
    - 返信はメッセージ本文のみとし、件名や署名は含めないでください。
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });
        return response.text.trim();
    } catch (error) {
        console.error("Error generating scout message:", error);
        return "メッセージの生成中にエラーが発生しました。";
    }
};