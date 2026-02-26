import * as fs from "fs";
import { BASE_URL, CAPTCHA_SITE_SECRET } from "../config";
import * as path from "path";
import * as bcrypt from "bcrypt";
import * as CryptoJS from "crypto-js";
import * as xlsx from "xlsx";
import axios from "axios";

export function generateRandomStr(len: number) {
  let result = "";
  const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const charactersLength = characters.length;
  for (let i = 0; i < len; i++) {
    result += characters.charAt(Math.floor(Math.random() * charactersLength));
  }
  return result;
}

export function generateRandomIDStr(len: number) {
  let result = "";
  const characters = "abcdefghijklmnopqrstuvwxyz0123456789";
  const charactersLength = characters.length;
  for (let i = 0; i < len; i++) {
    result += characters.charAt(Math.floor(Math.random() * charactersLength));
  }
  return result;
}

export function generateUuid(prefix: string, len = 6): string {
  let result = "";
  const characters = "0123456789";
  const charactersLength = characters.length;
  for (let i = 0; i < len; i++) {
    result += characters.charAt(Math.floor(Math.random() * charactersLength));
  }
  return prefix + result;
}

export function generateLicenseKey(len: number, pairs = 4): string {
  let result = "";
  const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  const charactersLength = characters.length;

  for (let i = 0; i < len; i += 1) {
    result += characters.charAt(Math.floor(Math.random() * charactersLength));
  }
  return (result.match(new RegExp(`.{1,${pairs}}`, "g")) || []).join("-");
}

export function generatePasswordHash(password: string) {
  return bcrypt.hashSync(password, 10);
}

export function isValidPassword(password: string, passwordHash) {
  return bcrypt.compareSync(password, passwordHash);
}

export function uploadImageFile(file: any, folder: string) {
  const fileName = "img_" + generateRandomStr(10) + path.extname(file.originalname);
  if (!fs.existsSync(`uploads/images/${folder}`)) {
    fs.mkdirSync(`uploads/images/${folder}`, { recursive: true });
  }
  const uploadPath = `uploads/images/${folder}/${fileName}`;
  const imageUrl = `${BASE_URL}/images/${folder}/${fileName}`;

  fs.writeFileSync(uploadPath, file.buffer);
  return imageUrl;
}

export function getXlsxFile(headers: Array<string>, body: Array<Array<any>>) {
  const workbook = xlsx.utils.book_new();
  const worksheet = xlsx.utils.aoa_to_sheet([]);

  xlsx.utils.book_append_sheet(workbook, worksheet);

  xlsx.utils.sheet_add_aoa(worksheet, [headers], { origin: "A1" });
  xlsx.utils.sheet_add_aoa(worksheet, body, { origin: "A2" });

  return xlsx.write(workbook, { bookType: "xlsx", type: "buffer" });
}

export function generateRoomUID(userId1: number, userId2: number) {
  const [_userId1, _userId2] = userId1 < userId2 ? [userId1, userId2] : [userId2, userId1];
  return { roomUid: `${_userId1}_${_userId2}`, userIds: [_userId1, _userId2] };
}

export function decodeRoomUID(roomUid: string) {
  return roomUid.split("_");
}

const SP_OAUTH_STATE_CRYPT_SECRET_KEY = "WG55Lj5YImKAUV5wr1f025s0BgieAQZ4";

export function generateOAuthState(data: string) {
  const encrypted = CryptoJS.AES.encrypt(data, SP_OAUTH_STATE_CRYPT_SECRET_KEY).toString();
  return CryptoJS.enc.Base64.parse(encrypted).toString(CryptoJS.enc.Hex);
}

export function decryptOAuthState(encoded: string) {
  const decoded = CryptoJS.enc.Hex.parse(encoded).toString(CryptoJS.enc.Base64);
  return CryptoJS.AES.decrypt(decoded, SP_OAUTH_STATE_CRYPT_SECRET_KEY).toString(CryptoJS.enc.Utf8);
}

export function getCurrentMonthDate() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1);
}

export function getCurrentMonthDays() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 0).getDate();
}

export function isSocialField(field: string) {
  return ["linkedIn", "facebook", "twitter", "telegram", "instagram"].includes(field);
}

export function isNormalField(field: string) {
  return ["id", "title", "email", "phone", "address", "website", "created_at", "updated_at"].includes(field);
}

export async function verifyCaptcha(captcha: string): Promise<boolean> {
  try {
    const { data } = await axios.post(
      `https://www.google.com/recaptcha/api/siteverify?secret=${CAPTCHA_SITE_SECRET}&response=${captcha}`,
    );
    return data.success;
  } catch (e) {
    return false;
  }
}

export const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
