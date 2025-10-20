import io.javalin.Javalin;
import io.javalin.json.JavalinJackson;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.HashMap;
import java.util.Map;

class UserCredentials {
    private String email;
    private String password;
    public String getEmail() { return email; }
    public String getPassword() { return password; }
}

public class Main {
    private static Map<String, Portfolio> userPortfolios = new HashMap<>();

    public static void main(String[] args) {
        DatabaseService.initializeDatabase();
        UserService userService = new UserService();
        
        Javalin app = Javalin.create(config -> {
            config.plugins.enableCors(cors -> cors.add(it -> it.anyHost()));
            config.jsonMapper(new JavalinJackson(new ObjectMapper()));
        }).start(7071);

        System.out.println("✅ API BACKEND SERVER IS RUNNING at http://localhost:7071");

        app.post("/api/register", ctx -> {
            UserCredentials user = ctx.bodyAsClass(UserCredentials.class);
            if (userService.registerUser(user.getEmail(), user.getPassword())) {
                userPortfolios.put(user.getEmail(), new Portfolio());
                ctx.status(201).result("Registration successful");
            } else {
                ctx.status(400).result("Registration failed: Email may already be in use.");
            }
        });

        app.post("/api/login", ctx -> {
            UserCredentials user = ctx.bodyAsClass(UserCredentials.class);
            if (userService.checkLogin(user.getEmail(), user.getPassword())) {
                ctx.status(200).json(Map.of("message", "Login successful", "email", user.getEmail()));
            } else {
                ctx.status(401).result("Login failed: Invalid email or password.");
            }
        });

        app.post("/api/reset-password", ctx -> {
            UserCredentials user = ctx.bodyAsClass(UserCredentials.class);
            if (userService.resetPassword(user.getEmail(), user.getPassword())) {
                ctx.status(200).result("Password reset successful.");
            } else {
                ctx.status(404).result("Password reset failed: User not found.");
            }
        });

        app.get("/api/portfolio/{email}", ctx -> {
            String email = ctx.pathParam("email");
            Portfolio portfolio = userPortfolios.computeIfAbsent(email, k -> new Portfolio());
            ctx.json(portfolio);
        });

        app.post("/api/transaction/{email}", ctx -> {
            String email = ctx.pathParam("email");
            Portfolio portfolio = userPortfolios.get(email);
            if (portfolio == null) {
                ctx.status(404).result("User portfolio not found."); return;
            }
            TransactionRequest request = ctx.bodyAsClass(TransactionRequest.class);
            if ("buy".equalsIgnoreCase(request.getType())) {
                portfolio.addStock(new Stock(request.getSymbol(), "New Stock", request.getQuantity(), request.getPurchasePrice(), request.getCurrentPrice()));
                ctx.status(200).json(portfolio);
            } else if ("sell".equalsIgnoreCase(request.getType())) {
                if (portfolio.sellStock(request.getSymbol(), request.getQuantity())) {
                    ctx.status(200).json(portfolio);
                } else {
                    ctx.status(400).result("Sell failed: Not enough shares.");
                }
            } else {
                ctx.status(400).result("Invalid transaction type.");
            }
        });
    }
}