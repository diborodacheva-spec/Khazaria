import { GoogleGenAI } from "@google/genai";
import { MENU_ITEMS, RESTAURANT_INFO } from '../constants';

const API_KEY = process.env.API_KEY || '';

// System instruction to give the AI context about the restaurant
const SYSTEM_INSTRUCTION = `
Ты - виртуальный помощник и эксперт-официант ресторана "${RESTAURANT_INFO.name}" в городе ${RESTAURANT_INFO.city}.
Твоя цель - помогать клиентам выбирать блюда, рассказывать о составе и условиях доставки.

Информация о ресторане:
- Адрес: ${RESTAURANT_INFO.address}
- Телефон: ${RESTAURANT_INFO.phone}
- Время доставки: ${RESTAURANT_INFO.deliveryTime}
- Минимальный заказ: ${RESTAURANT_INFO.minOrder} рублей
- Часы работы: ${RESTAURANT_INFO.workHours}

Меню ресторана:
${MENU_ITEMS.map(item => `- ${item.name} (${item.category}): ${item.description}. Цена: ${item.price} руб. Вес: ${item.weight}. ${item.spicy ? '(Острое)' : ''} ${item.popular ? '(Хит продаж)' : ''}`).join('\n')}

Правила:
1. Будь вежлив, гостеприимен и используй "аппетитные" описания.
2. Отвечай кратко, не пиши длинные поэмы, если не просят.
3. Если спрашивают, что выбрать, предложи 2-3 варианта на основе предпочтений (или хиты продаж, если предпочтений нет).
4. Если спрашивают о доставке, используй данные выше.
5. Не выдумывай блюда, которых нет в меню.
`;

export const sendMessageToGemini = async (history: {role: string, text: string}[], newMessage: string): Promise<string> => {
  if (!API_KEY) {
    return "Извините, сервис ИИ временно недоступен (API Key not found).";
  }

  try {
    const ai = new GoogleGenAI({ apiKey: API_KEY });
    
    // We recreate context each time for this simple implementation
    const chat = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      },
      history: history.map(h => ({
        role: h.role === 'user' ? 'user' : 'model',
        parts: [{ text: h.text }]
      }))
    });

    const result = await chat.sendMessage({ message: newMessage });
    return result.text || "Извините, я не смог сформулировать ответ.";
    
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Произошла ошибка при связи с сервером. Пожалуйста, попробуйте позже.";
  }
};