import OpenAI from "openai";
import { OPENAI_API_KEY } from "../config";

const openai = new OpenAI({ apiKey: OPENAI_API_KEY });

export default class AI {
  static async generateMessage(prompt: string) {
    const completion = await openai.completions.create({
      model: "gpt-3.5-turbo-instruct",
      prompt: prompt,
      max_tokens: 1000,
      temperature: 0,
    });

    return completion.choices[0].text;
  }
}
