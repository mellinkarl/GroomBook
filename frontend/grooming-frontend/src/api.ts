import axios from "axios";
import { fetchAuthSession } from "@aws-amplify/auth";
export const api = axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL });

api.interceptors.request.use(async (cfg) => {
    const session = await fetchAuthSession().catch(() => null);
    const token = session?.tokens?.accessToken?.toString();
    if (token) {
        cfg.headers.Authorization = "Bearer " + token;
    }
    return cfg;
})
