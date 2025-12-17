import { GoogleGenAI } from "@google/genai";
import { Vehicle, TireRecord } from "../types";

const initGenAI = () => {
  if (!process.env.API_KEY) {
    console.warn("API Key is missing. AI features will be disabled.");
    return null;
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const analyzeMaintenanceHistory = async (
  vehicle: Vehicle,
  records: TireRecord[]
): Promise<string> => {
  const ai = initGenAI();
  if (!ai) return "請設定 API Key 以使用 AI 分析功能。";

  // Filter records for this vehicle only
  const vehicleRecords = records.filter(r => r.vehicleId === vehicle.id);

  if (vehicleRecords.length === 0) {
    return "尚無維修紀錄，無法進行 AI 分析。請先新增輪胎更換紀錄。";
  }

  // Sort by odometer descending
  const sortedRecords = [...vehicleRecords].sort((a, b) => b.odometer - a.odometer);

  const prompt = `
    你是一位專業的重型機具與車輛維修技師與數據分析師。請根據以下車輛資訊與輪胎更換紀錄，提供一份簡短的繁體中文分析報告。

    **車輛資訊:**
    - 車種: ${vehicle.type}
    - 車輛編號: ${vehicle.vehicleNumber} (${vehicle.year})
    - 目前里程: ${vehicle.currentOdometer} km

    **維修紀錄 (由新到舊):**
    ${JSON.stringify(sortedRecords, null, 2)}

    **請特別注意紀錄中的以下欄位:**
    - reason (更換原因): 注意是正常「磨耗」還是意外「刺破」。
    - tpms (胎壓偵測): 注意是否有安裝 TPMS。
    - installedStatus (安裝狀態): 注意是換「新胎」還是「堪用胎」。
    - newTireId/oldTireId (輪胎編號): 用於追蹤。

    **請分析以下幾點:**
    1. **花費習慣**: 總花費估算，並分析使用「新胎」或「堪用胎」的策略是否經濟。
    2. **更換頻率與原因**: 根據里程數判斷更換頻率。若有頻繁的「刺破」紀錄，請提出警告或建議（如檢查路況或駕駛習慣）。
    3. **異常偵測**: 是否有某些位置 (如左前、右後) 特別常更換？
    4. **建議**: 針對目前的輪胎配置與更換模式，提供專業建議。

    請用條列式回答，語氣專業但親切。總字數控制在 350 字以內。
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });
    return response.text || "無法生成分析報告，請稍後再試。";
  } catch (error) {
    console.error("AI Analysis Error:", error);
    return "AI 分析發生錯誤，請檢查網路連線或 API Key 設定。";
  }
};