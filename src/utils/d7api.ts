import axios from "axios";
import { D7_API_KEY } from "../config";

export default class D7api {
  static API_URI = "https://dash.d7leadfinder.com/app/api";

  static async _call(path: string, params?: { [key: string]: string | number }) {
    try {
      let p = "";
      if (params) {
        for (const key in params) {
          p += `&${key}=${params[key]}`;
        }
      }

      const res = await axios.get(`${this.API_URI}${path}?key=${D7_API_KEY}${p}`);
      return { success: true, data: res.data };
    } catch (e: any) {
      if (e.response?.status != 404) {
        const error_message = e.message;
        return { success: false, error_message: error_message };
      } else {
        console.error("D7 API call failed:", e);
      }
    }
    return { success: false, error_message: "Can not connect to D7 API!" };
  }

  /**
   * get history
   */
  static async getHistory() {
    const path = `/history/`;
    return this._call(path);
  }

  /**
   * get results
   */
  static async getResults(searchId: number) {
    const path = `/results/`;
    return this._call(path, { id: searchId });
  }

  /**
   * get search
   */
  static async getSearch(keyword: string, country: string, location: string) {
    const path = `/search/`;
    return this._call(path, { keyword, country, location });
  }

  /**
   * get accounts
   */
  static async getAccount() {
    const path = `/account/`;
    return this._call(path);
  }

  /**
   * get suggested keywords
   */
  static async getKeywords() {
    return this._call(`/keywords/`);
  }
}
