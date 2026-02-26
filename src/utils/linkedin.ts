import axios from "axios";
import { D7_API_KEY, LINKEDIN_CLIENT_ID, LINKEDIN_CLIENT_SECRET, LINKEDIN_REDIRECT_URI } from "../config";

export default class Linkedin {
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
   * get access token by auth code
   */
  static async exchangeAccessTokenByCode(code: string) {
    try {
      const payload = {
        grant_type: "authorization_code",
        code: code,
        client_id: LINKEDIN_CLIENT_ID,
        client_secret: LINKEDIN_CLIENT_SECRET,
        redirect_uri: LINKEDIN_REDIRECT_URI,
      };

      const res = await axios.post(`https://www.linkedin.com/oauth/v2/accessToken`, payload, {
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      });
      return { success: true, data: res.data };
    } catch (e: any) {
      if (e.response?.status != 404) {
        const error_message = e.message;
        return { success: false, error_message: error_message };
      } else {
        console.error("Linkedin API call failed:", e);
      }
    }
    return { success: false, error_message: "Can not connect to Linkedin API!" };
  }

  /**
   * get access token by refresh token
   */
  static async exchangeAccessTokenByRefreshToken(refresh_token: string) {
    try {
      const payload = {
        grant_type: "refresh_token",
        refresh_token: refresh_token,
        client_id: LINKEDIN_CLIENT_ID,
        client_secret: LINKEDIN_CLIENT_SECRET,
        redirect_uri: LINKEDIN_REDIRECT_URI,
      };

      const res = await axios.post(`https://www.linkedin.com/oauth/v2/accessToken`, payload, {
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      });
      return { success: true, data: res.data };
    } catch (e: any) {
      if (e.response?.status != 404) {
        const error_message = e.message;
        return { success: false, error_message: error_message };
      } else {
        console.error("Linkedin API call failed:", e);
      }
    }
    return { success: false, error_message: "Can not connect to Linkedin API!" };
  }

  /**
   * get token validation status
   */
  static async introspectToken(token: string) {
    try {
      const payload = {
        token: token,
        client_id: LINKEDIN_CLIENT_ID,
        client_secret: LINKEDIN_CLIENT_SECRET,
      };

      const res = await axios.post(`https://www.linkedin.com/oauth/v2/introspectToken`, payload, {
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      });
      return { success: true, data: res.data };
    } catch (e: any) {
      if (e.response?.status != 404) {
        const error_message = e.message;
        return { success: false, error_message: error_message };
      } else {
        console.error("Linkedin API call failed:", e);
      }
    }
    return { success: false, error_message: "Can not connect to Linkedin API!" };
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
