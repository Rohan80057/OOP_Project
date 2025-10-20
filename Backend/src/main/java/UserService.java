import org.mindrot.jbcrypt.BCrypt;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;

public class UserService {

    /**
     * Registers a new user by hashing their password and storing it in the database.
     * @param email The user's email address.
     * @param password The user's plain-text password.
     * @return true if registration is successful, false otherwise (e.g., email already exists).
     */
    public boolean registerUser(String email, String password) {
        // Hash the user's password for security before storing it.
        String hashedPassword = BCrypt.hashpw(password, BCrypt.gensalt());
        String sql = "INSERT INTO users(email, password) VALUES(?, ?)";

        try (Connection conn = DatabaseService.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {
            
            pstmt.setString(1, email);
            pstmt.setString(2, hashedPassword);
            pstmt.executeUpdate();
            return true; // Success
        } catch (SQLException e) {
            System.err.println("Error registering user: " + e.getMessage());
            return false; // Failure (likely because the UNIQUE constraint on email was violated)
        }
    }

    /**
     * Checks if the provided email and password match a record in the database.
     * @param email The user's email address.
     * @param password The user's plain-text password.
     * @return true if the credentials are valid, false otherwise.
     */
    public boolean checkLogin(String email, String password) {
        String sql = "SELECT password FROM users WHERE email = ?";
        
        try (Connection conn = DatabaseService.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {
            
            pstmt.setString(1, email);
            ResultSet rs = pstmt.executeQuery();

            // Check if a user with that email was found in the database.
            if (rs.next()) {
                String hashedPasswordFromDB = rs.getString("password");
                // Use BCrypt's built-in function to safely compare the plain-text password
                // with the hashed password from the database.
                return BCrypt.checkpw(password, hashedPasswordFromDB);
            }
        } catch (SQLException e) {
            System.err.println("Error checking login: " + e.getMessage());
        }
        return false; // User not found or password incorrect
    }

    /**
     * Updates the password for an existing user.
     * @param email The email of the user whose password should be reset.
     * @param newPassword The new plain-text password.
     * @return true if the password was updated successfully, false otherwise (e.g., user not found).
     */
    public boolean resetPassword(String email, String newPassword) {
        // First, check if the user actually exists to provide a clear error message.
        String checkSql = "SELECT email FROM users WHERE email = ?";
        try (Connection conn = DatabaseService.getConnection();
             PreparedStatement checkStmt = conn.prepareStatement(checkSql)) {
            checkStmt.setString(1, email);
            if (!checkStmt.executeQuery().next()) {
                System.out.println("Password reset failed: user not found.");
                return false; // User does not exist
            }
        } catch (SQLException e) {
            System.err.println("Error checking user existence: " + e.getMessage());
            return false;
        }

        // If the user exists, proceed to hash the new password and update the database.
        String newHashedPassword = BCrypt.hashpw(newPassword, BCrypt.gensalt());
        String updateSql = "UPDATE users SET password = ? WHERE email = ?";

        try (Connection conn = DatabaseService.getConnection();
             PreparedStatement updateStmt = conn.prepareStatement(updateSql)) {
            updateStmt.setString(1, newHashedPassword);
            updateStmt.setString(2, email);
            int rowsAffected = updateStmt.executeUpdate();
            return rowsAffected > 0; // Returns true if the update statement modified at least one row.
        } catch (SQLException e) {
            System.err.println("Error resetting password: " + e.getMessage());
            return false;
        }
    }
}