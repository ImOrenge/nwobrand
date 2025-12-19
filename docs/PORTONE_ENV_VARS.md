# PortOne Payment System - Environment Variables

## Required Environment Variables

Add these to your `.env.local` file:

```bash
# PortOne Configuration
NEXT_PUBLIC_PORTONE_STORE_ID=your_store_id_here
NEXT_PUBLIC_PORTONE_CHANNEL_KEY=your_channel_key_here
PORTONE_API_SECRET=your_api_secret_here
PORTONE_WEBHOOK_SECRET=your_webhook_secret_here
```

## Variable Descriptions

### `NEXT_PUBLIC_PORTONE_STORE_ID`
- **Where to find**: PortOne Dashboard → Settings → Store ID
- **Used in**: Client-side payment requests
- **Public**: Yes (safe to expose in browser)

### `NEXT_PUBLIC_PORTONE_CHANNEL_KEY`
- **Where to find**: PortOne Dashboard → Channels → Select your channel → Channel Key
- **Used in**: Client-side payment requests
- **Public**: Yes (safe to expose in browser)

### `PORTONE_API_SECRET`
- **Where to find**: PortOne Dashboard → API Keys → API Secret
- **Used in**: Server-side payment verification
- **Public**: NO - Keep secret, never expose to client

### `PORTONE_WEBHOOK_SECRET`
- **Where to find**: PortOne Dashboard → Webhooks → Create webhook → Webhook Secret
- **Used in**: Webhook signature verification
- **Public**: NO - Keep secret, never expose to client

## Webhook Configuration

After deploying to production:

1. Go to PortOne Dashboard → Webhooks
2. Click "Create Webhook"
3. Set Webhook URL:
   ```
   https://your-domain.com/api/payment/webhook
   ```
4. Select events to receive:
   - `Transaction.Paid` (required)
5. Copy the Webhook Secret and add it to your environment variables
6. Save the webhook configuration

## Testing Locally

For local testing with webhooks, you'll need a tunneling service like ngrok:

```bash
# Terminal 1: Start your dev server
npm run dev

# Terminal 2: Start ngrok
ngrok http 3000
```

Then use the ngrok URL for webhook configuration:
```
https://abc123.ngrok.io/api/payment/webhook
```

## Security Notes

- Never commit `.env.local` to version control
- API secrets and webhook secrets must be kept private
- Only public variables (prefixed with `NEXT_PUBLIC_`) are exposed to the browser
- Webhook signature verification prevents unauthorized requests
