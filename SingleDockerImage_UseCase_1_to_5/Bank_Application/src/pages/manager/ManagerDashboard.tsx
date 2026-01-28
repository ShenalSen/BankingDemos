import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CreditCard } from "lucide-react";
import AdminLayout from "@/layouts/AdminLayout";
import { useEffect, useState } from "react";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import CreditCardApprovePopup from "@/components/modals/CreditCardApprovePopup";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import type { CreditCardRequest } from "@/types";
import StatusBadge from "@/components/StatusBadge";
import { requestService } from "@/services/request.service";
import { Skeleton } from "@/components/ui/skeleton";

const REQUESTS_PER_PAGE = 8;

const getPageNumbers = (totalPages: number, currentPage: number) => {
  if (totalPages <= 5) return Array.from({ length: totalPages }, (_, i) => i + 1);
  if (currentPage <= 3) return [1, 2, 3, 4, "...", totalPages];
  if (currentPage >= totalPages - 2) return [1, "...", totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
  return [1, "...", currentPage - 1, currentPage, currentPage + 1, "...", totalPages];
};

const getButtonConfig = (workflow_status: string | undefined) => {
  if (!workflow_status) return null;
  if (workflow_status.includes("STARTED")) {
    return {
      text: "Approve CIB",
      className: "border-orange-500 text-orange-600 hover:bg-orange-50"
    };
  }
  if (workflow_status.includes("CIB_APPROVED")) {
    return {
      text: "Approve Credit Rating",
      className: "border-blue-500 text-blue-600 hover:bg-blue-50 hover:text-blue-900"
    };
  }
  if (workflow_status.includes("CREDIT_RATING_APPROVED")) {
    return {
      text: "Approve Credit Limit",
      className: "border-green-500 text-green-600 hover:bg-green-50 hover:text-green-900"
    };
  }
  return null;
};

// SKELETON for accordion list
const CreditCardRequestsSkeleton = () => (
  <div className="h-full max-h-[400px] overflow-y-scroll">
    <Accordion type="single" collapsible className="w-full">
      {Array.from({ length: REQUESTS_PER_PAGE }).map((_, i) => (
        <AccordionItem
          key={i}
          value={`skeleton-${i}`}
          className="border-b last:border-b-0"
        >
          <AccordionTrigger className="flex items-center justify-between gap-3 px-2 py-4">
            <div className="flex flex-row xs:items-center xs:gap-4 w-full">
              <Skeleton className="h-6 w-32 flex-1" />
              <Skeleton className="h-6 w-40 flex-1" />
              <Skeleton className="h-6 w-24 flex-1" />
            </div>
          </AccordionTrigger>
          <AccordionContent className="bg-orange-50/30 px-2 py-4 rounded-b-xl">
            <div className="border-b py-2 mb-2 flex flex-row gap-2 items-center justify-between">
              <Skeleton className="h-6 w-44" />
              <Skeleton className="h-8 w-32" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1 text-sm">
              {Array.from({ length: 10 }).map((_, j) => (
                <Skeleton key={j} className="h-4 w-full mb-2" />
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  </div>
);

const ManagerDashboard = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCreditCard, setSelectedCreditCard] = useState<CreditCardRequest | null>(null);
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [creditCardRequests, setCreditCardRequests] = useState<CreditCardRequest[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await requestService.getAllCreditCardRequests();
      setCreditCardRequests(data || []);
    } catch (error) {
      setCreditCardRequests([]);
      console.error("Error fetching account details:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const totalRequests = creditCardRequests.length;
  const totalPages = Math.ceil(totalRequests / REQUESTS_PER_PAGE);

  const paginatedRequests = creditCardRequests.slice(
    (currentPage - 1) * REQUESTS_PER_PAGE,
    currentPage * REQUESTS_PER_PAGE
  );
  const pageNumbers = getPageNumbers(totalPages, currentPage);

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  const workflowHandle = async ({
    applicationId,
    isApproved,
  }: {
    applicationId: string;
    isApproved: boolean;
  }) => {
    await requestService.creditCardWorkflow({
      applicationId: applicationId,
      isApproved,
    }).then(() => {
      fetchData();
      setSelectedCreditCard(null);
      setIsPopupOpen(false);
    }).catch((error) => {
      console.error("Error handling workflow action:", error);
      // Optionally show an error message to the user
    });
  }

  return (
    <AdminLayout name="Manager" url="/manager">
      <div className="w-full h-full min-h-[calc(100vh-150px)] flex flex-col">
        <Card className="w-full h-full max-w-6xl mx-auto rounded-2xl shadow-md border">
          <CardContent className="px-6 h-full">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-6">
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-orange-50 p-3">
                  <CreditCard size={24} className="text-orange-500" />
                </div>
                <h2 className="text-2xl font-semibold">
                  Credit Card Approval
                </h2>
              </div>
            </div>

            {loading ? (
              <CreditCardRequestsSkeleton />
            ) : creditCardRequests && creditCardRequests.length > 0 ? (
              <div className="h-full max-h-[400px] overflow-y-scroll">
                {/* Accordion List */}
                <Accordion type="single" collapsible className="w-full">
                  {paginatedRequests.map((row) => {
                    const config = getButtonConfig(row.workflow_status);
                    return (
                      <AccordionItem
                        key={row.application_id}
                        value={row.application_id ?? ""}
                        className="border-b last:border-b-0"
                      >
                        {/* Trigger - summary row */}
                        <AccordionTrigger className="flex items-center justify-between gap-3 px-2 py-4 focus:outline-none transition hover:bg-orange-50 rounded-xl data-[state=open]:bg-orange-50">
                          <div className="flex flex-row xs:items-center xs:gap-4 w-full">
                            <span className="font-medium text-base flex-1">{row.name}</span>
                            <span className="text-sm flex-1 font-semibold">Annual Income: ${row.annual_income || 0}</span>
                            <span className="flex-1"><StatusBadge status={row.status ?? "PENDING"} /></span>
                          </div>
                        </AccordionTrigger>
                        {/* Content - show all extra info not in trigger */}
                        <AccordionContent className="bg-orange-50/30 px-2 py-4 rounded-b-xl">
                          <div className="border-b py-2 mb-2 flex flex-row gap-2 items-center justify-between">
                            <div>
                              <span className="font-semibold">Workflow Status: </span>
                              <span>{row.workflow_status}</span>
                            </div>
                            {row.status === "PENDING" && config && (
                              <div className="flex gap-2">
                                {/* Approve Button */}
                                <Button
                                  variant="outline"
                                  className={`w-auto ${config.className}`}
                                  onClick={() => workflowHandle({
                                    applicationId: row.application_id || "",
                                    isApproved: true,
                                  })}
                                >
                                  {config.text}
                                </Button>
                                {/* Reject Button */}
                                <Button
                                  variant="destructive"
                                  className="w-auto"
                                  onClick={() => {
                                    workflowHandle({
                                      applicationId: row.application_id || "",
                                      isApproved: false,
                                    })
                                  }}
                                >
                                  Reject
                                </Button>
                              </div>
                            )}
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1 text-sm">
                            <div>
                              <span className="font-semibold">Customer ID: </span>
                              {row.userId}
                            </div>
                            <div>
                              <span className="font-semibold">SSN: </span>
                              {row.social_security_number}
                            </div>
                            <div>
                              <span className="font-semibold">Annual Income: </span>
                              ${row.annual_income}
                            </div>
                            <div>
                              <span className="font-semibold">Employment Status: </span>
                              {row.employment_status}
                            </div>
                            <div>
                              <span className="font-semibold">Email: </span>
                              {row.email}
                            </div>
                            <div>
                              <span className="font-semibold">Phone: </span>
                              {row.phone}
                            </div>
                            <div className="sm:col-span-2">
                              <span className="font-semibold">Address: </span>
                              {row.address}
                            </div>
                            <div>
                              <span className="font-semibold">Requested Credit Limit: </span>
                              {row.credit_limit !== null ? row.credit_limit : "—"}
                            </div>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1 text-sm py-2">
                            <div>
                              <span className="font-semibold">Credit Score: </span>
                              {row.credit_score || "—"}
                            </div>
                            <div>
                              <span className="font-semibold">Credit Rating: </span>
                              {row.credit_rating || "—"}
                            </div>
                            <div>
                              <span className="font-semibold">Approved Credit Limit: </span>
                              {row.approved_credit_limit || "—"}
                            </div>
                            {row.message && <div className="sm:col-span-2">
                              <span className="font-semibold">Message: </span>
                              {row.message}
                            </div>}
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    );
                  })}
                </Accordion>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex justify-end mt-4">
                    <Pagination>
                      <PaginationContent>
                        <PaginationItem>
                          <PaginationPrevious
                            onClick={() => handlePageChange(currentPage - 1)}
                            aria-disabled={currentPage === 1}
                            className={currentPage === 1 ? "pointer-events-none opacity-50" : ""}
                          />
                        </PaginationItem>
                        {pageNumbers.map((num, idx) =>
                          num === "..." ? (
                            <PaginationItem key={idx}>
                              <PaginationEllipsis />
                            </PaginationItem>
                          ) : (
                            <PaginationItem key={num}>
                              <PaginationLink
                                isActive={currentPage === num}
                                onClick={() => handlePageChange(Number(num))}
                                className={currentPage === num ? "bg-primary text-white hover:bg-primary/90 hover:text-white" : ""}
                              >
                                {num}
                              </PaginationLink>
                            </PaginationItem>
                          )
                        )}
                        <PaginationItem>
                          <PaginationNext
                            onClick={() => handlePageChange(currentPage + 1)}
                            aria-disabled={currentPage === totalPages}
                            className={currentPage === totalPages ? "pointer-events-none opacity-50" : ""}
                          />
                        </PaginationItem>
                      </PaginationContent>
                    </Pagination>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center text-muted-foreground py-8">
                No credit card requests found.
              </div>
            )}
          </CardContent>
        </Card>

        {/* Popup */}
        <CreditCardApprovePopup
          isOpen={isPopupOpen}
          onClose={() => setIsPopupOpen(false)}
          applicationId={selectedCreditCard?.application_id || ""}
          status={selectedCreditCard?.status || "PENDING"}
          fetchData={() => {
            setSelectedCreditCard(null);
            setIsPopupOpen(false);
          }}
        />
      </div>
    </AdminLayout>
  );
};

export default ManagerDashboard;
