// import { Card, CardContent } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import { CreditCard, Pencil } from "lucide-react";
// import AdminLayout from "@/layouts/AdminLayout";
// import { useState } from "react";
// import {
//   Pagination,
//   PaginationContent,
//   PaginationEllipsis,
//   PaginationItem,
//   PaginationLink,
//   PaginationNext,
//   PaginationPrevious,
// } from "@/components/ui/pagination";
// import { useNavigate } from "react-router-dom";
// import CreditCardApprovePopup from "@/components/modals/CreditCardApprovePopup";
// import type { CreditCardRequest } from "@/types";

// const REQUESTS_PER_PAGE = 4;

// const creditCardRequests: CreditCardRequest[] = [
//   {
//     userId: "100112456",
//     social_security_number: "123-45-6789",
//     first_name: "John",
//     last_name: "Doe",
//     credit_limit: 10000,
//     annual_income: 50000,
//     employment_status: "Employed",
//     status: "Pending",
//   },
//   {
//     userId: "100112457",
//     social_security_number: "234-56-7890",
//     first_name: "Jane",
//     last_name: "Smith",
//     credit_limit: 8000,
//     annual_income: 60000,
//     employment_status: "Self-Employed",
//     status: "Approved",
//   },
//   {
//     userId: "100112458",
//     social_security_number: "345-67-8901",
//     first_name: "Alice",
//     last_name: "Johnson",
//     credit_limit: 7000,
//     annual_income: 45000,
//     employment_status: "Employed",
//     status: "Pending",
//   },
//   {
//     userId: "100112459",
//     social_security_number: "456-78-9012",
//     first_name: "Bob",
//     last_name: "Williams",
//     credit_limit: 12000,
//     annual_income: 70000,
//     employment_status: "Employed",
//     status: "Rejected",
//   },
//   {
//     userId: "100112460",
//     social_security_number: "567-89-0123",
//     first_name: "Eve",
//     last_name: "Brown",
//     credit_limit: 9000,
//     annual_income: 80000,
//     employment_status: "Self-Employed",
//     status: "Rejected",
//   },
// ];

// const StatusBadge = ({ status }: { status: string }) => {
//   let color = "";
//   let text = "";
//   switch (status) {
//     case "Approved":
//       color = "bg-green-100 text-green-800";
//       text = "Approved";
//       break;
//     case "Rejected":
//       color = "bg-red-100 text-red-700";
//       text = "Rejected";
//       break;
//     default:
//       color = "bg-yellow-100 text-yellow-800";
//       text = "Pending";
//   }
//   return (
//     <span
//       className={`px-4 py-1 rounded-2xl text-xs font-semibold ${color} whitespace-nowrap`}
//     >
//       {text}
//     </span>
//   );
// };

// const getPageNumbers = (totalPages: number, currentPage: number) => {
//   if (totalPages <= 5) {
//     return Array.from({ length: totalPages }, (_, i) => i + 1);
//   }
//   if (currentPage <= 3) {
//     return [1, 2, 3, 4, "...", totalPages];
//   }
//   if (currentPage >= totalPages - 2) {
//     return [1, "...", totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
//   }
//   return [
//     1,
//     "...",
//     currentPage - 1,
//     currentPage,
//     currentPage + 1,
//     "...",
//     totalPages,
//   ];
// };

// const CreditCardReqManagement = () => {
//   const [currentPage, setCurrentPage] = useState(1);
//   const navigate = useNavigate();

//   const [selectedCreditCard, setSelectedCreditCard] = useState<any>(null);
//   const [isPopupOpen, setIsPopupOpen] = useState(false);

//   const totalRequests = creditCardRequests.length;
//   const totalPages = Math.ceil(totalRequests / REQUESTS_PER_PAGE);

//   const paginatedRequests = creditCardRequests.slice(
//     (currentPage - 1) * REQUESTS_PER_PAGE,
//     currentPage * REQUESTS_PER_PAGE
//   );

//   const pageNumbers = getPageNumbers(totalPages, currentPage);

//   const handlePageChange = (page: number) => {
//     if (page < 1 || page > totalPages) return;
//     setCurrentPage(page);
//   };

//   const handleUpdate = (creditCard: any) => {
//     setSelectedCreditCard(creditCard);
//     setIsPopupOpen(true);
//   };

//   return (
//     <AdminLayout>
//       <div className="w-full min-h-[calc(100vh-150px)] flex flex-col">
//         <Card className="w-full max-w-6xl mx-auto rounded-2xl shadow-md border bg-white">
//           <CardContent className="p-4 md:p-8">
//             {/* Header */}
//             <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-6">
//               <div className="flex items-center gap-3">
//                 <div className="rounded-full bg-orange-50 p-3">
//                   <CreditCard size={24} className="text-orange-500" />
//                 </div>
//                 <h2 className="text-2xl md:text-2xl font-semibold">
//                   Credit Card Approval
//                 </h2>
//               </div>
//               <div className="flex flex-row justify-end gap-3 w-full md:w-auto">
//                 <Button
//                   className="bg-[#FF8700] hover:bg-[#fb9a33] text-white font-semibold px-6"
//                   onClick={() => navigate("/admin")}
//                 >
//                   Home
//                 </Button>
//               </div>
//             </div>
//             {/* List header */}
//             <div className="hidden md:grid grid-cols-8 text-xs font-semibold text-gray-700 py-2 px-2 bg-gray-50 rounded-t">
//               <span>User ID</span>
//               <span>SSN</span>
//               <span>Name</span>
//               <span>Credit Limit</span>
//               <span>Annual Income</span>
//               <span>Employment Status</span>
//               <span>Status</span>
//               <span className="text-center"> </span>
//             </div>
//             <div className="flex flex-col">
//               {paginatedRequests.map((row, i) => (
//                 <div
//                   key={i}
//                   className="flex flex-col md:grid md:grid-cols-8 items-center border-b last:border-b-0 py-3 px-2 hover:bg-orange-50 transition text-sm"
//                 >
//                   {/* Mobile: Stack labels and values */}
//                   <div className="flex flex-row md:block w-full md:w-auto">
//                     <span className="block md:hidden font-medium min-w-[110px]">User ID: </span>
//                     <span>{row.userId}</span>
//                   </div>
//                   <div className="flex flex-row md:block w-full md:w-auto">
//                     <span className="block md:hidden font-medium min-w-[110px]">SSN: </span>
//                     <span>{row.social_security_number}</span>
//                   </div>
//                   <div className="flex flex-row md:block w-full md:w-auto">
//                     <span className="block md:hidden font-medium min-w-[110px]">Name: </span>
//                     <span>{row.first_name} {row.last_name}</span>
//                   </div>
//                   <div className="flex flex-row md:block w-full md:w-auto">
//                     <span className="block md:hidden font-medium min-w-[110px]">Credit Limit: </span>
//                     <span>{row.credit_limit}</span>
//                   </div>
//                   <div className="flex flex-row md:block w-full md:w-auto">
//                     <span className="block md:hidden font-medium min-w-[110px]">Annual Income: </span>
//                     <span>{row.annual_income}</span>
//                   </div>
//                   <div className="flex flex-row md:block w-full md:w-auto">
//                     <span className="block md:hidden font-medium min-w-[110px]">Employment Status: </span>
//                     <span>{row.employment_status}</span>
//                   </div>
//                   <div className="flex flex-row md:block w-full md:w-auto">
//                     <span className="block md:hidden font-medium min-w-[110px]">Status: </span>
//                     <StatusBadge status={row.status ?? "Pending"} />
//                   </div>
//                   <div className="flex justify-end md:justify-center w-full md:w-auto mt-2 md:mt-0">
//                     <Button
//                       size="icon"
//                       variant="ghost"
//                       className="hover:bg-orange-100"
//                       onClick={() => handleUpdate(row)}
//                     >
//                       <Pencil size={18} className="text-orange-500" />
//                     </Button>
//                   </div>
//                 </div>
//               ))}
//             </div>
//             {/* Pagination */}
//             {totalPages > 1 && (
//               <div className="flex justify-end mt-4">
//                 <Pagination>
//                   <PaginationContent>
//                     <PaginationItem>
//                       <PaginationPrevious
//                         onClick={() => handlePageChange(currentPage - 1)}
//                         aria-disabled={currentPage === 1}
//                         className={
//                           currentPage === 1
//                             ? "pointer-events-none opacity-50"
//                             : ""
//                         }
//                       />
//                     </PaginationItem>
//                     {pageNumbers.map((num, idx) =>
//                       num === "..." ? (
//                         <PaginationItem key={idx}>
//                           <PaginationEllipsis />
//                         </PaginationItem>
//                       ) : (
//                         <PaginationItem key={num}>
//                           <PaginationLink
//                             isActive={currentPage === num}
//                             onClick={() => handlePageChange(Number(num))}
//                             className={
//                               currentPage === num
//                                 ? "bg-primary text-white hover:bg-primary/90 hover:text-white"
//                                 : ""
//                             }
//                           >
//                             {num}
//                           </PaginationLink>
//                         </PaginationItem>
//                       )
//                     )}
//                     <PaginationItem>
//                       <PaginationNext
//                         onClick={() => handlePageChange(currentPage + 1)}
//                         aria-disabled={currentPage === totalPages}
//                         className={
//                           currentPage === totalPages
//                             ? "pointer-events-none opacity-50"
//                             : ""
//                         }
//                       />
//                     </PaginationItem>
//                   </PaginationContent>
//                 </Pagination>
//               </div>
//             )}
//           </CardContent>
//         </Card>

//         <CreditCardApprovePopup
//           isOpen={isPopupOpen}
//           onClose={() => setIsPopupOpen(false)}
//           applicationId={selectedCreditCard?.userId || ""}
//           status={selectedCreditCard?.status || "Pending"}
//           fetchData={() => {
//             setSelectedCreditCard(null);
//             setIsPopupOpen(false);
//           }}
//         />
//       </div>
//     </AdminLayout>
//   );
// };

// export default CreditCardReqManagement;
