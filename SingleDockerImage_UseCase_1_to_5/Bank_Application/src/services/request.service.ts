import type {
    CreditCardRequest,
    CreditCardStatus,
    CreditCardRequestResponse,
} from "@/types";
import axiosClient from "./axiosClient";
import toast from "react-hot-toast";

export const requestService = {
    creditCardRequest: async (
        payload: CreditCardRequest
    ): Promise<CreditCardRequestResponse> => {
        const updatedPayload: CreditCardRequest = {
            first_name: payload.first_name,
            last_name: payload.last_name,
            email: payload.email,
            social_security_number: payload.social_security_number,
            phone: payload.phone,
            address: payload.address,
            credit_limit: payload.credit_limit,
            annual_income: payload.annual_income,
            employment_status: payload.employment_status,
        };
        return toast.promise(
            axiosClient
                .post(`/creditCardRequest/1.0.0/workflow/start`, updatedPayload)
                .then((response) => {
                    console.log("Credit card request response:", response);
                    if (response.status === 200) {
                        sessionStorage.setItem("applicationId", response.data);
                        return response.data;
                    } else {
                        throw new Error("Failed to submit credit card request");
                    }
                }),
            {
                loading: "Submitting credit card request...",
                success: "Credit card request submitted successfully.",
                error: (err: any) =>
                    err?.message || "Error submitting credit card request.",
            }
        );
    },

    creditCardRequestStatus: async (): Promise<CreditCardStatus> => {
        try {
            const applicationId =
                await requestService.getRequestApplicationIdByUserId();

            if (!applicationId) {
                throw new Error("Application ID not found");
            }

            const response = await axiosClient.get(
                `/creditcardrequest_application/1.0.0/status/${applicationId}`
            );
            console.log("Credit card request status response:", response.data);
            if (response.status === 200) {
                return response.data;
            } else {
                throw new Error("Failed to fetch credit card request status");
            }
        } catch (error: any) {
            console.error("Error fetching credit card request status:", error);
            throw error;
        }
    },

    getRequestApplicationIdByUserId: async (): Promise<string> => {
        try {
            const userString = sessionStorage.getItem("user");
            if (!userString) {
                throw new Error("User not found");
            }
            const user = JSON.parse(userString);
            const response = await axiosClient.get(
                `/creditcardmanagment/1.0.0/creditcardrequest_application/customer_id/${user.id}`
            );

            if (response.status === 200) {
                return response.data[0];
            } else {
                throw new Error("No accounts found");
            }
        } catch (error: any) {
            console.error("Error fetching accounts:", error);
            throw error;
        }
    },

    getAllCreditCardRequests: async (): Promise<CreditCardRequest[]> => {
        try {
            const response = await axiosClient.get(
                `/creditcardmanagment/1.0.0/creditcardrequest_application`
            );

            if (response.status === 200 && Array.isArray(response.data)) {
                return response.data.map((request: any) => ({
                    userId: request.customer_id,
                    name: request.name,
                    email: request.email,
                    social_security_number: request.social_security_number,
                    phone: request.phone,
                    address: request.address,
                    credit_limit: request.credit_limit,
                    annual_income: request.annual_income,
                    employment_status: request.employment_status,
                    status: request.status,
                    application_id: request.application_id,
                    message: request.message,
                    credit_score: request.credit_score,
                    approved_credit_limit: request.approved_credit_limit,
                    credit_rating: request.credit_rating,
                    workflow_status: request.workflow_status,
                }));
            } else {
                throw new Error("No accounts found");
            }
        } catch (error: any) {
            console.error("Error fetching accounts:", error);
            throw error;
        }
    },

    creditCardWorkflow: async ({
        isApproved,
        applicationId,
    }: {
        isApproved: boolean;
        applicationId: string;
    }): Promise<void> => {
        return toast.promise(
            (async () => {
                const response = await axiosClient.post(
                    `/creditCardRequest/1.0.0/workflow`,
                    {
                        isApproved: isApproved,
                        application_id: applicationId,
                    }
                );
                console.log("Credit card workflow response:", response);
                if (response.status !== 200) {
                    throw new Error("Failed to update credit card request");
                }
                return (
                    response.data.message || "Credit card request updated successfully"
                );
            })(),
            {
                loading: "Updating credit card request...",
                success: (data) => data,
                error: "Failed to update credit card request",
            }
        );
    },
};
