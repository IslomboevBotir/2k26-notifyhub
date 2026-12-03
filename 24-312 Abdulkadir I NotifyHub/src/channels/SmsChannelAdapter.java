
package channels;

// Adapter Pattern
public class SmsChannelAdapter implements Channel {

    private final LegacySmsGateway gateway;
    private final int priorityCode;

    public SmsChannelAdapter(LegacySmsGateway gateway, int priorityCode) {
        this.gateway = gateway;
        this.priorityCode = priorityCode;
    }

    @Override
    public boolean send(String recipient, String text) {

        byte[] payload = text.getBytes(
                java.nio.charset.StandardCharsets.UTF_8
        );

        int response = gateway.send_sms(
                recipient,
                payload,
                priorityCode
        );

        return response == 200;
    }

    @Override
    public String getChannelName() {
        return "sms";
    }
}
