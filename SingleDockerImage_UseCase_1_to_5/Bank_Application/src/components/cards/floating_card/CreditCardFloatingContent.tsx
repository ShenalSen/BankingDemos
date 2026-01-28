import type { CreditCardRequest } from "@/types";

const response = {
  first_name: "John",
  last_name: "Doe",
  email: "johndoe@email.com",
  social_security_number: "123-45-6789",
  phone: "123-456-7890",
  address: "123 Main Street, Cityville, USA",
  credit_limit: 10000,
  annual_income: 50000,
  employment_status: "Employed" as const,
};

const CreditCardFloatingContent = ({
  setData,
}: {
  setData: (data: CreditCardRequest) => void;
}) => {
  const handleClick = () => {
    setData(response);
  };

  return (
    <div>
      
      <div
        className="group flex items-start gap-3 rounded-2xl shadow-sm border px-4 py-3 cursor-pointer transition border-green-200 bg-green-50 hover:shadow-lg hover:scale-[1.01] focus:shadow-lg focus:scale-[1.01] hover:border-blue-400 focus:border-blue-400"
        tabIndex={0}
        role="button"
        onClick={handleClick}
      >
        <span className="flex w-8 h-8 rounded-full font-bold items-center justify-center text-lg mt-1 transition bg-green-100 text-green-600">
          ✔
        </span>
        <div className="flex flex-col justify-center w-full">
         
          <div className="text-xs text-gray-500 font-mono">
            {response.first_name} {response.last_name}
          </div>
          <div className="text-xs text-gray-500 font-mono">
            Email: {response.email}
          </div>
          <div className="text-xs text-gray-500 font-mono">
            SSN: {response.social_security_number}
          </div>
          <div className="text-xs text-gray-500 font-mono">
            Phone: {response.phone}
          </div>
          <div className="text-xs text-gray-500 font-mono">
            Address: {response.address}
          </div>
          <div className="text-xs text-gray-500 font-mono">
            Credit limit: {response.credit_limit}
          </div>
          <div className="text-xs text-gray-500 font-mono">
            Income: {response.annual_income}
          </div>
          <div className="text-xs text-gray-500 font-mono">
            Status: {response.employment_status}
          </div>
        </div>
        {/* Hover arrow cue */}
        <span className="opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition ml-2 text-blue-500 translate-x-[-10px] group-hover:translate-x-0 group-focus:translate-x-0">
          →
        </span>
      </div>
    </div>
  );
};

export default CreditCardFloatingContent;
