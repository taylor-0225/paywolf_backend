import axios from "axios";
import { PADDLE_API_KEY, PADDLE_IS_SANDBOX } from "../config";

export default class Paddle {
  static API_URI = PADDLE_IS_SANDBOX ? "https://sandbox-api.paddle.com" : "https://api.paddle.com";

  static headers = {
    Authorization: `Bearer ${PADDLE_API_KEY}`,
  };

  static async _getCall(path: string) {
    try {
      const res = await axios.get(`${this.API_URI}${path}`, { headers: this.headers });
      return { success: true, data: res.data };
    } catch (e: any) {
      if (e.response?.status != 404) {
        const error_message = e.response.data.error.errors[0].message;
        return { success: false, error_message: error_message };
      } else {
        console.error("Paddle API call failed:", e);
      }
    }
    return { success: false, error_message: "Can not connect to Paddle!" };
  }

  static async _postCall(path: string, payload: any) {
    try {
      const res = await axios.post(`${this.API_URI}${path}`, payload, { headers: this.headers });
      return { success: true, data: res.data };
    } catch (e: any) {
      if (e.response?.status != 404) {
        const error_message = e.response.data.error.errors[0].message;
        console.log("error,", e.response.data.error.errors);
        return { success: false, error_message: error_message };
      } else {
        console.error("Paddle API call failed:", e);
      }
    }
    return { success: false, error_message: "Can not connect to Paddle!" };
  }

  static async _patchCall(path: string, payload: any) {
    try {
      const res = await axios.patch(`${this.API_URI}${path}`, payload, { headers: this.headers });
      return { success: true, data: res.data };
    } catch (e: any) {
      if (e.response?.status != 404) {
        const error_message = e.response.data.error.errors[0].message;
        return { success: false, error_message: error_message };
      } else {
        console.error("Paddle API call failed:", e);
      }
    }
    return { success: false, error_message: "Can not connect to Paddle!" };
  }

  /**
   * list subscription
   */
  static async listSubscription(customer_id: string, price_id?: string) {
    let path = `/subscriptions?customer_id=${customer_id}&status=active,trialing&order_by=created_at`;
    if (price_id) {
      path += `&price_id=${price_id}`;
    }
    return this._getCall(path);
  }

  /**
   * get subscription
   */
  static async getSubscription(subscriptionId: string) {
    const path = `/subscriptions/${subscriptionId}`;
    return this._getCall(path);
  }

  /**
   * update subscription
   */
  static async updateSubscription(subscriptionId: string, payload: any) {
    const path = `/subscriptions/${subscriptionId}`;
    return this._patchCall(path, payload);
  }

  /**
   * cancel subscription
   */
  static async cancelSubscription(subscriptionId: string, payload: any) {
    const path = `/subscriptions/${subscriptionId}/cancel`;
    return this._postCall(path, payload);
  }

  static async getPrices() {
    return this._getCall(`/prices`);
  }

  static async createPrice(payload: any) {
    return this._postCall(`/prices`, payload);
  }

  static async getPrice(priceId: string) {
    return this._getCall(`/prices/${priceId}`);
  }

  static async setPrice(priceId: string, payload: any) {
    return this._patchCall(`/prices/${priceId}`, payload);
  }

  static async getInvoiceUrl(transactionId: string) {
    return this._getCall(`/transactions/${transactionId}/invoice`);
  }

  static async getCustomer(customerId: string) {
    return this._getCall(`/customers/${customerId}`);
  }
}
