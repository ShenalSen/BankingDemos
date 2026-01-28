package main

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"time"

	_ "github.com/go-sql-driver/mysql"
	"github.com/google/uuid"
	"github.com/spf13/viper"
)

// AccountInput struct for input JSON
type AccountInput struct {
	CustomerId     string  `json:"customer_id"`
	AccountType    string  `json:"account_type"`
	Currency       string  `json:"currency"`
	InitialBalance float64 `json:"initial_balance"`
}

// Account struct representing account data
type Account struct {
	AccountNumber string    `json:"account_id"`
	AccountType   string    `json:"account_type"`
	Currency      string    `json:"currency"`
	Balance       float64   `json:"balance"`
	CreatedAt     time.Time `json:"created_at"`
	Status        string    `json:"status"`
	CustomerId    string    `json:"customer_id"`
}

// MySQL DB connection
var db *sql.DB

func main() {
	viper.AddConfigPath(".")
	viper.SetConfigName("Config")
	viper.SetConfigType("toml")

	if err := viper.ReadInConfig(); err != nil {
		log.Fatalf("Error reading config file: %v", err)
	}

	username := viper.GetString("username")
	password := viper.GetString("password")
	host := viper.GetString("host")
	port := viper.GetString("port")
	database := viper.GetString("database")

	var err error
	dsn := fmt.Sprintf("%s:%s@tcp(%s:%s)/%s", username, password, host, port, database)
	db, err = sql.Open("mysql", dsn)
	if err != nil {
		log.Fatalf("Error connecting to database: %v", err)
	}
	defer db.Close()

	if err = db.Ping(); err != nil {
		log.Fatalf("Error pinging the database: %v", err)
	}

	http.HandleFunc("/accounts", accountsHandler)
	http.HandleFunc("/accounts/", accountHandler)
	http.HandleFunc("/transfers", transferFunds)
	http.HandleFunc("/accounts/customer/", getAccountByCustomerId)
	
	fmt.Println("Server running on port 9093...")
	if err := http.ListenAndServe(":9093", nil); err != nil {
		log.Fatalf("Error starting the server: %v", err)
	}
}
func accountsHandler(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case http.MethodGet:
		getAllAccounts(w)
	case http.MethodPost:
		createAccount(w, r)
	default:
		http.Error(w, "Invalid request method", http.StatusMethodNotAllowed)
	}
}

func accountHandler(w http.ResponseWriter, r *http.Request) {
	accountNumber := r.URL.Path[len("/accounts/"):]
	switch r.Method {
	case http.MethodGet:
		getAccount(w, accountNumber)
	case http.MethodPatch:
		patchAccount(w, r, accountNumber)
	default:
		http.Error(w, "Invalid request method", http.StatusMethodNotAllowed)
	}
}

func createAccount(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Invalid request method", http.StatusMethodNotAllowed)
		return
	}

	var accountDetails AccountInput
	if err := json.NewDecoder(r.Body).Decode(&accountDetails); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	account := Account{
		AccountNumber: uuid.New().String()[:10],
		Balance:       accountDetails.InitialBalance,
		CreatedAt:     time.Now(),
		Status:        "ACTIVE",
		CustomerId:    accountDetails.CustomerId,
		AccountType:   accountDetails.AccountType,
		Currency:      accountDetails.Currency,
	}

	_, err := db.Exec(
		"INSERT INTO accounts (account_id, customer_id, account_type, currency, balance, created_at, status) VALUES (?, ?, ?, ?, ?, ?, ?)",
		account.AccountNumber, account.CustomerId, account.AccountType, account.Currency, account.Balance, account.CreatedAt, account.Status,
	)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(account)
}

func getAllAccounts(w http.ResponseWriter) {
	rows, err := db.Query("SELECT account_id, account_type, currency, balance, created_at, status, customer_id FROM accounts ORDER BY created_at DESC")
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	var accounts []Account
	for rows.Next() {
		var account Account
		var createdAt string
		if err := rows.Scan(&account.AccountNumber, &account.AccountType, &account.Currency, &account.Balance, &createdAt, &account.Status, &account.CustomerId); err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}
		account.CreatedAt, _ = time.Parse(time.DateTime, createdAt)
		accounts = append(accounts, account)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(accounts)
}

func getAccount(w http.ResponseWriter, accountNumber string) {
	var account Account
	var createdAt string

	err := db.QueryRow("SELECT account_id, account_type, currency, balance, created_at, status, customer_id FROM accounts WHERE account_id = ?",
		accountNumber).Scan(&account.AccountNumber, &account.AccountType, &account.Currency, &account.Balance, &createdAt, &account.Status, &account.CustomerId)

	if err != nil {
		http.Error(w, "Account not found", http.StatusNotFound)
		return
	}

	account.CreatedAt, _ = time.Parse(time.DateTime, createdAt)
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(account)
}

func getAccountByCustomerId(w http.ResponseWriter, r *http.Request) {
	customerId := r.URL.Path[len("/accounts/customer/"):]
	if customerId == "" {
		http.Error(w, "Customer ID is required", http.StatusBadRequest)
		return
	}
	var account Account
	var createdAt string
	err := db.QueryRow("SELECT account_id, account_type, currency, balance, created_at, status, customer_id FROM accounts WHERE customer_id = ? LIMIT 1",
		customerId).Scan(&account.AccountNumber, &account.AccountType, &account.Currency, &account.Balance, &createdAt, &account.Status, &account.CustomerId)
	if err != nil {
		http.Error(w, "Account not found for the given customer ID", http.StatusNotFound)
		return
	}
	account.CreatedAt, _ = time.Parse(time.DateTime, createdAt)
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(account)
}

func patchAccount(w http.ResponseWriter, r *http.Request, accountNumber string) {
	var updates map[string]interface{}
	if err := json.NewDecoder(r.Body).Decode(&updates); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}
	var account Account
	var createdAt string

	err := db.QueryRow("SELECT account_id, account_type, currency, balance, created_at, status, customer_id FROM accounts WHERE account_id = ?",
		accountNumber).Scan(&account.AccountNumber, &account.AccountType, &account.Currency, &account.Balance, &createdAt, &account.Status, &account.CustomerId)

	if err != nil {
		http.Error(w, "Account not found", http.StatusNotFound)
		return
	}

	for field, value := range updates {

		switch field {
		case "account_type":
			if err := updateAccountField(accountNumber, "account_type", value); err != nil {
				http.Error(w, err.Error(), http.StatusInternalServerError)
				return
			}
			sendJSONResponse(w, "Account updated successfully")

		case "status":
			if value != "ACTIVE" && value != "DISABLED" {
				http.Error(w, "Invalid status", http.StatusBadRequest)
				return
			}
			if value == "ACTIVE" {
				if err := updateAccountField(accountNumber, "status", value); err != nil {
					http.Error(w, err.Error(), http.StatusInternalServerError)
					return
				}
				sendJSONResponse(w, "Successfully activated the account")
				return
			}
			if err := updateAccountField(accountNumber, "status", value); err != nil {
				http.Error(w, err.Error(), http.StatusInternalServerError)
				return
			}
			sendJSONResponse(w, "Account disabled successfully")

		case "amount":
			amount := value.(float64)
			if err := handleAmountUpdate(w, accountNumber, amount); err != nil {
				return
			}
			if amount > 0 {
				sendJSONResponse(w, "Deposit successful")
			} else {
				sendJSONResponse(w, "Withdrawal successful")
			}

		default:
			http.Error(w, "Invalid field", http.StatusBadRequest)
			return
		}
	}
}

func transferFunds(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Invalid request method", http.StatusMethodNotAllowed)
		return
	}

	var transfer map[string]interface{}
	if err := json.NewDecoder(r.Body).Decode(&transfer); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	fromAccount := transfer["fromAccountNumber"].(string)
	toAccount := transfer["toAccountNumber"].(string)
	amount := transfer["amount"].(float64)

	handleAmountUpdate(w, fromAccount, -amount)
	handleAmountUpdate(w, toAccount, amount)

	sendJSONResponse(w, "Transfer successful")
}

func updateAccountField(accountNumber, field string, value interface{}) error {
	_, err := db.Exec(fmt.Sprintf("UPDATE accounts SET %s = ? WHERE account_id = ?", field), value, accountNumber)
	return err
}

func handleAmountUpdate(w http.ResponseWriter, accountNumber string, amount float64) error {
	var balance float64
	err := db.QueryRow("SELECT balance FROM accounts WHERE account_id = ?", accountNumber).Scan(&balance)
	if err != nil {
		http.Error(w, "Account not found", http.StatusNotFound)
		return err
	}

	newBalance := balance + amount
	if newBalance < 0 {
		http.Error(w, "Insufficient funds", http.StatusBadRequest)
		return fmt.Errorf("insufficient funds")
	}

	_, err = db.Exec("UPDATE accounts SET balance = ? WHERE account_id = ?", newBalance, accountNumber)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
	}
	return err
}

func sendJSONResponse(w http.ResponseWriter, message string) {
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": message})
}

