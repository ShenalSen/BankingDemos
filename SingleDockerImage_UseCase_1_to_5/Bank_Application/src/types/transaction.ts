export type Transaction = {
    type: "PURCHASE" | "INTEREST" | "TRANSFER" | "WITHDRAWAL" | "DEPOSIT" | "PAYMENT";
    entity: string;
    date: string;
    amount: string;
    in: boolean; 
}
