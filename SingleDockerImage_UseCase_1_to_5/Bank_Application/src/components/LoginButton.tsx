import { Button } from "@/components/ui/button";

// src/components/LoginButton.tsx
const LoginButton = () => {
  const handleLogin = () => {
    const params = new URLSearchParams({
      response_type: "code",
      client_id: import.meta.env.VITE_WSO2_CLIENT_ID,
      redirect_uri: import.meta.env.VITE_WSO2_CALLBACK_URL,
      scope: import.meta.env.VITE_WSO2_SCOPE,
      state: "randomstring", // (You can add your logic)
    }).toString();

    window.location.href = `${import.meta.env.VITE_WSO2_AUTH_URL}?${params}`;
  };

  return (
    <Button
      className="px-4 py-2 "
      onClick={handleLogin}
    >
      Login with WSO2
    </Button>
  );
};

export default LoginButton;
