import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import authService from "@/services/auth.service";

const Callback = () => {
    const navigate = useNavigate();

    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const code = urlParams.get("code");
        if (!code) return;

        // Exchange the code for a token
        const getToken = async () => {

            await authService.callback(code).then((decodedToken) => {
                console.log("Decoded Token:", decodedToken);

                if (decodedToken && decodedToken.role && Array.isArray(decodedToken.role)) {
                    if (decodedToken.role.includes("bank_admin_role")) {
                        sessionStorage.setItem("user", JSON.stringify({
                            id: "1234567890",
                            role: "admin",
                            accountId: "43c51b6b-1",
                        }));
                        navigate("/admin");
                    } else if (decodedToken.role.includes("bank_user_role")) {
                        sessionStorage.setItem("user", JSON.stringify({
                            id: "1234567890",
                            role: "user",
                            accountId: "43c51b6b-1",
                        }));
                        navigate("/user");
                    }
                }

            }).catch((error) => {
                console.error("Error during token exchange:", error);
                navigate("/");
            });



        };

        getToken();
    }, [navigate]);

    return <div>Authorizing...</div>;
};

export default Callback;
