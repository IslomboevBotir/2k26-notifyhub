package notifyhub;

import java.io.FileOutputStream;
import java.io.FileDescriptor;
import java.io.PrintStream;
import java.nio.charset.StandardCharsets;
import java.util.Scanner;

import notifyhub.app.ConsoleMenu;
import notifyhub.core.NotifyHub;

public class Main {
    public static void main(String[] args) {
        System.setOut(new PrintStream(new FileOutputStream(FileDescriptor.out), true, StandardCharsets.UTF_8));
        Scanner in = new Scanner(System.in, StandardCharsets.UTF_8);
        new ConsoleMenu(new NotifyHub(), in).run();
    }
}
