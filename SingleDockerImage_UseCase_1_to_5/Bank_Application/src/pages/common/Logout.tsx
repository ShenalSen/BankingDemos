import { useEffect } from "react";
import axios from "axios";

const Logout = () => {
  useEffect(() => {
    // Parse params from URL
    const urlParams = new URLSearchParams(window.location.search);
    const idTokenHint = urlParams.get("id_token_hint");
    const postLogoutRedirectUri = urlParams.get("post_logout_redirect_uri");
    const state = urlParams.get("state");

    if (!idTokenHint || !postLogoutRedirectUri) {
      // Missing params, just redirect to home or login
      window.location.href = "/";
      return;
    }

    // Prepare POST data as x-www-form-urlencoded
    const params = new URLSearchParams();
    params.append("id_token_hint", idTokenHint);
    params.append("post_logout_redirect_uri", postLogoutRedirectUri);
    if (state) params.append("state", state);

    axios.post("https://localhost:9443/oidc/logout", params, {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      withCredentials: true, // if cookies/session needed
    })
      .then(() => {
        // After logout, redirect the user
        window.location.href = postLogoutRedirectUri;
      })
      .catch(() => {
        // On error, fallback redirect
        window.location.href = "/";
      });
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <p>Logging you out…</p>
    </div>
  );
};

export default Logout;
