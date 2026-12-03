package channels;

public class LegacySmsGateway {

    public int send_sms(String phone, byte[] payload, int priority_code) {
        String message = new String(
                payload,
                java.nio.charset.StandardCharsets.UTF_8
        );

        System.out.println(
                "[LEGACY SMS → " + phone + "] " +
                        message + " | Priority: " + priority_code
        );

        return 200;
    }
}