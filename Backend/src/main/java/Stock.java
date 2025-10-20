// File: Stock.java

public class Stock {
    // Private fields to encapsulate the data
    private String symbol;
    private String companyName;
    private int quantity;
    private double purchasePrice;
    private double currentPrice;

    // Constructor to initialize a new Stock object
    public Stock(String symbol, String companyName, int quantity, double purchasePrice, double currentPrice) {
        this.symbol = symbol;
        this.companyName = companyName;
        this.quantity = quantity;
        this.purchasePrice = purchasePrice;
        this.currentPrice = currentPrice;
    }

    // --- Public Getter Methods ---
    public String getSymbol() {
        return symbol;
    }

    public String getCompanyName() {
        return companyName;
    }

    public int getQuantity() {
        return quantity;
    }

    public double getPurchasePrice() {
        return purchasePrice;
    }

    public double getCurrentPrice() {
        return currentPrice;
    }

    // --- Public Setter Methods ---
    public void setQuantity(int quantity) {
        this.quantity = quantity;
    }

    public void setCurrentPrice(double currentPrice) {
        this.currentPrice = currentPrice;
    }
    
    public void setPurchasePrice(double purchasePrice) {
        this.purchasePrice = purchasePrice;
    }

    // --- Business Logic Methods ---

    /**
     * Calculates the current market value of this stock holding.
     * @return The total value (quantity * currentPrice).
     */
    public double calculateCurrentValue() {
        return this.quantity * this.currentPrice;
    }

    /**
     * Calculates the profit or loss for this stock holding.
     * @return The total profit or loss.
     */
    public double calculateProfitLoss() {
        return (this.currentPrice - this.purchasePrice) * this.quantity;
    }

    // Optional: Override toString() for easy printing and debugging
    @Override
    public String toString() {
        return "Stock{" +
                "symbol='" + symbol + '\'' +
                ", quantity=" + quantity +
                ", purchasePrice=" + purchasePrice +
                ", currentPrice=" + currentPrice +
                ", currentValue=" + calculateCurrentValue() +
                '}';
    }
}