// File: Portfolio.java

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

public class Portfolio {
    // Using a List from the Collections Framework to hold stocks
    private List<Stock> holdings;

    public Portfolio() {
        this.holdings = new ArrayList<>();
    }

    // --- Core Business Logic ---

    /**
     * Adds a new stock to the portfolio or updates an existing one.
     * @param stockToAdd The stock to add or merge.
     */
    public void addStock(Stock stockToAdd) {
        // Check if we already own this stock
        Optional<Stock> existingStockOpt = findStockBySymbol(stockToAdd.getSymbol());

        if (existingStockOpt.isPresent()) {
            // If stock exists, update its quantity and average the purchase price
            Stock existingStock = existingStockOpt.get();
            
            int newQuantity = existingStock.getQuantity() + stockToAdd.getQuantity();
            // Calculate the new weighted average purchase price
            double newAveragePrice = ((existingStock.getQuantity() * existingStock.getPurchasePrice()) + (stockToAdd.getQuantity() * stockToAdd.getPurchasePrice())) / newQuantity;

            existingStock.setQuantity(newQuantity);
            existingStock.setPurchasePrice(newAveragePrice);
        } else {
            // If it's a new stock, just add it to the list
            this.holdings.add(stockToAdd);
        }
    }

    /**
     * Sells a specified quantity of a stock.
     * @param symbol The symbol of the stock to sell.
     * @param quantityToSell The number of shares to sell.
     * @return true if the sale was successful, false otherwise.
     */
    public boolean sellStock(String symbol, int quantityToSell) {
        Optional<Stock> stockToSellOpt = findStockBySymbol(symbol);

        if (stockToSellOpt.isPresent()) {
            Stock stockToSell = stockToSellOpt.get();
            if (stockToSell.getQuantity() >= quantityToSell) {
                stockToSell.setQuantity(stockToSell.getQuantity() - quantityToSell);
                // If all shares are sold, remove the stock from the portfolio
                if (stockToSell.getQuantity() == 0) {
                    this.holdings.remove(stockToSell);
                }
                return true; // Sale successful
            }
        }
        return false; // Sale failed (not enough shares or stock not found)
    }

    /**
     * Calculates the total value of all stocks in the portfolio.
     * @return The combined current market value.
     */
    public double calculateTotalValue() {
        double totalValue = 0.0;
        for (Stock stock : this.holdings) {
            totalValue += stock.calculateCurrentValue();
        }
        return totalValue;
    }
    
    /**
     * Finds a stock in the portfolio by its symbol.
     * @param symbol The stock symbol to search for.
     * @return An Optional containing the Stock if found, otherwise an empty Optional.
     */
    public Optional<Stock> findStockBySymbol(String symbol) {
        return this.holdings.stream()
                .filter(stock -> stock.getSymbol().equalsIgnoreCase(symbol))
                .findFirst();
    }
    
    // --- Getters ---
    public List<Stock> getHoldings() {
        return this.holdings;
    }
}