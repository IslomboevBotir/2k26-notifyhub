package notifyhub.channels;

import java.nio.charset.StandardCharsets;

// Third-party SMS library (Adapter's adaptee). We treat it as untouchable:
// SmsChannelAdapter adapts it to Channel instead of changing this class.
public class LegacySmsGateway {
    public int sendSms(String phone, byte[] payload, int priorityCode) {
        if (phone == null || !phone.matches("\\+998\\d{9}")) {
            return 400;
        }
        System.out.println("[SMS → " + phone + "] " + new String(payload, StandardCharsets.UTF_8));
        return 200;
    }
}
