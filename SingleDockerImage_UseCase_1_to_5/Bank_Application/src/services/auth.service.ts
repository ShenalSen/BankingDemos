import type { DecodedToken } from "@/types";
import axios from "axios";
import { jwtDecode } from "jwt-decode";
import qs from "qs";
import { encode } from 'js-base64';

const authService = {
  async login(username: string, password: string) {

    const code =  encode(`${import.meta.env.VITE_WSO2_CLIENT_ID}:${import.meta.env.VITE_WSO2_CLIENT_SECRET}`)
    const config = {
      method: 'post',
      maxBodyLength: Infinity,
      url: `${import.meta.env.VITE_WSO2_TOKEN_URL}`,
      headers: {
        "Access-Control-Allow-Origin": '*',
        'Authorization': `Basic ${code}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      data: qs.stringify({
        'grant_type': 'password',
        'username': username,
        'password': password,
        'scope': import.meta.env.VITE_WSO2_SCOPE,
      }),
    };

    try {
      const response = await axios(config);
      console.log("Token received:", response.data);
      const decodedToken = this.decodeToken(response.data.access_token);
      if (!decodedToken) {
        throw new Error("Failed to decode token");
      }
      const token: DecodedToken = decodedToken as DecodedToken;
      console.log("Decoded token:", token);
      sessionStorage.setItem("access_token", response.data.access_token);
      sessionStorage.setItem("id_token", response.data.id_token);
      return token;
    } catch (error) {
      console.error("Login failed:", error);
      throw error;
    }
  },

  async callback(code: string) {
    const params = new URLSearchParams();
    params.append("grant_type", "authorization_code");
    params.append("code", code);
    params.append("redirect_uri", import.meta.env.VITE_WSO2_CALLBACK_URL);
    params.append("client_id", import.meta.env.VITE_WSO2_CLIENT_ID);
    params.append("client_secret", import.meta.env.VITE_WSO2_CLIENT_SECRET);

    try {
      console.log("Exchanging code for token with params:", params.toString());
      const response = await axios.post(
        import.meta.env.VITE_WSO2_TOKEN_URL,
        params,
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
        }
      );

      console.log("Token received:", response.data);
      const decodedToken = this.decodeToken(response.data.access_token);
      if (!decodedToken) {
        throw new Error("Failed to decode token");
      }
      const token: DecodedToken = decodedToken as DecodedToken;
      console.log("Decoded token:", token);
      sessionStorage.setItem("access_token", response.data.access_token);
      sessionStorage.setItem("id_token", response.data.id_token);
      return token;
    } catch (error) {
      console.error("Token exchange failed:", error);
      throw error;
    }
  },

  async logout() {
    try {
      const idToken = sessionStorage.getItem("id_token");
      if (!idToken) {
        console.warn("No ID token found in session storage.");
        return;
      }
      const redirectUri = import.meta.env.VITE_WSO2_LOGOUT_REDIRECT_URL;
      // window.location.href = `https://localhost:9446/oidc/logout?id_token_hint=${idToken}&post_logout_redirect_uri=${redirectUri}`;
      // https://localhost:9443/oidc/logout?id_token_hint=<id_token>&post_logout_redirect_uri=<redirect URI>&state=<state>
      window.location.href = `https://localhost:9446/oidc/logout?id_token_hint=${idToken}&post_logout_redirect_uri=${redirectUri}`;
      // sessionStorage.removeItem("access_token");
      // sessionStorage.removeItem("id_token");
      // sessionStorage.removeItem("user");
      // console.log("User logged out successfully.");
      // window.location.href = "/";
    } catch (error) {
      console.error("Logout failed:", error);
      throw error;
    }
  },

  decodeToken(token?: string) {
    if (!token) {
      const storedToken = sessionStorage.getItem("access_token");
      token = storedToken !== null ? storedToken : undefined;
    }

    if (!token) {
      console.warn("No token provided or found in session storage.");
      return null;
    }


    try {
      const decoded = jwtDecode(token);
      return decoded;
    } catch (error) {
      console.error("Token decoding failed:", error);
      return null;
    }
  }
};

export default authService;
