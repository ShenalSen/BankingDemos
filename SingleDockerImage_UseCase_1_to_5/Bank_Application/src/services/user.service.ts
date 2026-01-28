import type {
  User,
  UserUpdatePayload,
} from "@/types";
import axiosClient from "./axiosClient";
import toast from "react-hot-toast";

export const userService = {
  getUserProfile: async (): Promise<User> => {
    try {
      const user: User = JSON.parse(sessionStorage.getItem("user") || "{}");

      if (!user || !user.id) {
        throw new Error("User not found");
      }

      const response = await axiosClient.get(
        `/customerapi/1.0.0/customers/${user.id}`
      );

      const mappedUser: User = {
        id: response.data.customer_id,
        username: response.data.username,
        firstName: response.data.first_name,
        lastName: response.data.last_name,
        email: response.data.email,
        mobile: response.data.phone_number,
        address: response.data.address,
      };

      return mappedUser;
    } catch (error: any) {
      console.error("Error fetching user profile:", error);
      throw error;
    }
  },

  getuserProfileByUsername: async (username: string): Promise<string> => {
    try {
      if (!username) {
        throw new Error("User not found");
      }

      const response = await axiosClient.get(
        `/customerapi/1.0.0/customers/username/${username}`
      );
      console.log("acc data by id ", response.data)
      let user = JSON.parse(sessionStorage.getItem("user") || "{}");
      if (!user) throw new Error("User not found");
      user.id = response.data.customer_id;
      sessionStorage.setItem("user", JSON.stringify(user));
      return response.data.customer_id;
    } catch (error: any) {
      console.error("Error fetching user profile:", error);
      throw error;
    }
  },

  addUser: async (payload: User): Promise<void> => {
    const updatedPayload = {
      username: payload.username,
      first_name: payload.firstName,
      last_name: payload.lastName,
      email: payload.email,
      phone_number: payload.mobile,
      address: payload.address,
      password: payload.password,
      role: payload.apimRole,
    };

    console.log("Adding user with payload:", updatedPayload);

    return toast.promise(
      axiosClient.post(`/customerapi/1.0.0/customers`, updatedPayload)
        .then(response => {
          console.error("Failed to add user:", response);
          if (response.data.status === 201) {
            return;
          } else {
            if (response.data.message) {
              throw new Error(response.data.message);
            }
            throw new Error("Failed to add user");
          }
        }),
      {
        loading: "Adding user...",
        success: "User added successfully.",
        error: (err: any) => err?.message || "Error adding user."
      }
    );
  },

  getAllUsers: async (): Promise<User[]> => {
    try {
      const response = await axiosClient.get(`/customerapi/1.0.0/customers`);

      console.log("Get all users response:", response.data);

      if (response.status === 200) {
        const users: User[] = response.data.map((customer: any) => ({
          id: customer.customer_id,
          username: customer.username,
          firstName: customer.first_name,
          lastName: customer.last_name,
          email: customer.email,
          mobile: customer.phone_number,
          address: customer.address,
        }));
        return users;
      } else {
        throw new Error("Failed to fetch users");
      }
    } catch (error: any) {
      console.error("Error fetching users:", error);
      throw error;
    }
  },

  updateUser: async (payload: UserUpdatePayload): Promise<void> => {
    const updatedPayload = {
      address: payload.address,
      phone_number: payload.mobile,
      email: payload.email,
    };

    return toast.promise(
      axiosClient.put(`/customerapi/1.0.0/customers/${payload.id}`, updatedPayload)
        .then(response => {
          if (response.status === 200) {
            return;
          } else {
            throw new Error("Failed to update user");
          }
        }),
      {
        loading: "Updating user...",
        success: "User updated successfully.",
        error: (err: any) => err?.message || "Error updating user."
      }
    );
  },

  deleteUser: async (userId: string): Promise<void> => {
    if (!userId) {
      toast.error("User ID is required to delete a user.");
      throw new Error("User ID is required");
    }

    return toast.promise(
      axiosClient.delete(`/customerapi/1.0.0/customers/${userId}`)
        .then(response => {
          if (response.status === 200 && response.data.status === 204) {
            return;
          } else {
            throw new Error("Failed to delete user");
          }
        }),
      {
        loading: "Deleting user...",
        success: "User deleted successfully.",
        error: (err: any) => err?.message || "Error deleting user."
      }
    );
  }
};
