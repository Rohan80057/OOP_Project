public class TransactionRequest {
    private String type;
    private String symbol;
    private String companyName;
    private int quantity;
    private double purchasePrice; // Also used for sell price
    private double currentPrice;

    // Getters and Setters are needed for the JSON library to work.
    public String getType() { return type; }
    public String getSymbol() { return symbol; }
    public String getCompanyName() { return companyName; }
    public int getQuantity() { return quantity; }
    public double getPurchasePrice() { return purchasePrice; }
    public double getCurrentPrice() { return currentPrice; }

    public void setType(String type) { this.type = type; }
    public void setSymbol(String symbol) { this.symbol = symbol; }
    public void setCompanyName(String companyName) { this.companyName = companyName; }
    public void setQuantity(int quantity) { this.quantity = quantity; }
    public void setPurchasePrice(double price) { this.purchasePrice = price; }
    public void setCurrentPrice(double price) { this.currentPrice = price; }
}