package notifyhub.channels;

import java.nio.charset.StandardCharsets;

public class LegacySmsGateway {
    public int sendSms(String phone, byte[] payload, int priorityCode) {
        if (phone == null || !phone.matches("\\+998\\d{9}")) {
            return 400;
        }
        System.out.println("[SMS → " + phone + "] " + new String(payload, StandardCharsets.UTF_8));
        return 200;
    }
}
