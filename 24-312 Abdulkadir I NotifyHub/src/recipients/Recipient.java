
package recipients;

// Composite Pattern: User va Group uchun umumiy interfeys.
public interface Recipient {

    void receive(String message);

    String getName();
}
