import type { User } from "@/types";

const response: User = {
  username: "bank_user11",
  firstName: "John",
  lastName: "Doe",
  email: "johndoe@example.com",
  mobile: "1234567890",
  address: "123 Main Street, City, State, Country",
  apimRole: "bank_user_role",
  password: "user123",
};



const UserFloatingContent = ({
  setData,
}: {
  setData?: (data: User) => void;
}) => {
  const handleClick = () => {
    if (setData)
      setData({
        username: response.username,
        firstName: response.firstName,
        lastName: response.lastName,
        email: response.email,
        mobile: response.mobile,
        address: response.address,
        apimRole: response.apimRole as "bank_user_role",
        password: response.password,
      });
  };

  return (
    <div>
      <div className="flex gap-2 mb-4">
        <button
          className="px-3 py-1 text-xs rounded-full border font-semibold bg-green-500 text-white border-green-600 transition"
          disabled
        >
          Success
        </button>
      </div>
      <div
        className="group flex items-start gap-3 rounded-2xl shadow-sm border px-4 py-3 cursor-pointer transition border-green-200 bg-green-50 hover:shadow-lg hover:scale-[1.01] focus:shadow-lg focus:scale-[1.01] hover:border-blue-400 focus:border-blue-400"
        tabIndex={0}
        role="button"
        onClick={handleClick}
      >
        <span className="flex w-8 h-8 rounded-full font-bold items-center justify-center text-lg mt-1 bg-green-100 text-green-600 transition">
          ✔
        </span>
        <div className="flex flex-col justify-center w-full">
          <div className="text-xs text-gray-500 font-mono">
            Username : {response.username}
          </div>
          <div className="text-xs text-gray-500 font-mono">
            Name : {response.firstName} {response.lastName}
          </div>
          <div className="text-xs text-gray-500 font-mono">
            Email: {response.email}
          </div>
          <div className="text-xs text-gray-500 font-mono">
            Phone: {response.mobile}
          </div>
          <div className="text-xs text-gray-500 font-mono">
            Address: {response.address}
          </div>
          <div className="text-xs text-gray-500 font-mono">
            Role: {response.apimRole}
            </div>
          <div className="text-xs text-gray-500 font-mono">
            Password: {response.password}
            </div>
        </div>
        <span className="opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition ml-2 text-blue-500 translate-x-[-10px] group-hover:translate-x-0 group-focus:translate-x-0">
          →
        </span>
      </div>
    </div>
  );
};

export default UserFloatingContent;
