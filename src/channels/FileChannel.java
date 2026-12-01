
package channels;

import java.io.FileWriter;
import java.io.IOException;

public class    FileChannel implements Channel {

    @Override
    public boolean send(String recipient, String text) {
        try (FileWriter writer = new FileWriter("notifications.txt", true)) {

            writer.write("[FILE → " + recipient + "] " + text);
            writer.write(System.lineSeparator());

            return true;

        } catch (IOException e) {
            System.out.println("File sending failed: " + e.getMessage());
            return false;
        }
    }

    @Override
    public String getChannelName() {
        return "file";
    }
}
