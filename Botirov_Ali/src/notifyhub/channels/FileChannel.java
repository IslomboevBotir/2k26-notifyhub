package notifyhub.channels;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;

import notifyhub.notifications.NotificationType;
import notifyhub.recipients.User;

public class FileChannel implements Channel {
    private final Path file;

    public FileChannel(Path file) {
        this.file = file;
    }

    @Override
    public String name() {
        return "file";
    }

    @Override
    public boolean send(User recipient, String text, NotificationType type) {
        String line = "[" + recipient.name() + "] " + text + System.lineSeparator();
        try {
            Files.writeString(file, line, StandardCharsets.UTF_8,
                    StandardOpenOption.CREATE, StandardOpenOption.APPEND);
            System.out.println("[File → " + file + "] saved for " + recipient.name());
            return true;
        } catch (IOException e) {
            System.out.println("[File] could not write: " + e.getMessage());
            return false;
        }
    }
}
