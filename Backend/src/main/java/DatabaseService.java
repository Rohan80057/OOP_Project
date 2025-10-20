import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.sql.Statement;

public class DatabaseService {
    // The connection string for PostgreSQL.
    // It specifies the driver (jdbc:postgresql), the host (localhost), the port (5432),
    // and the database name we just created (stockportfolio).
    private static final String DB_URL = "jdbc:postgresql://localhost:5432/stockportfolio";
    private static final String USER = "postgres"; // The username you connect with
    private static final String PASS = "postgres"; // The password you set during installation

    public static Connection getConnection() throws SQLException {
        return DriverManager.getConnection(DB_URL, USER, PASS);
    }

    public static void initializeDatabase() {
        // SQL to create the users table.
        // It includes a unique ID for each user, their email, and their hashed password.
        String createUserTableSql = "CREATE TABLE IF NOT EXISTS users ("
                + " id SERIAL PRIMARY KEY,"
                + " email TEXT NOT NULL UNIQUE,"
                + " password TEXT NOT NULL"
                + ");";

        // We can add more tables later, like a 'portfolios' table.
        
        try (Connection conn = getConnection();
             Statement stmt = conn.createStatement()) {
            // Execute the SQL to create the table
            stmt.execute(createUserTableSql);
            System.out.println("✅ Database initialized. 'users' table is ready.");
        } catch (SQLException e) {
            System.err.println("❌ Database initialization failed: " + e.getMessage());
        }
    }
}