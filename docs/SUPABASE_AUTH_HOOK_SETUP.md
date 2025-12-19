# Supabase Auth Hook Configuration

## Required Environment Variable

Add the following to your `.env.local` file:

```env
# Supabase Auth Hook Secret
# Generate a secure random string for webhook authentication
SUPABASE_AUTH_HOOK_SECRET=your_secure_random_secret_here
```

**To generate a secure secret, run:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Supabase Dashboard Configuration

### Step 1: Generate and Add Secret to .env.local

1. Generate a secure secret using the command above
2. Add `SUPABASE_AUTH_HOOK_SECRET` to your `.env.local` file
3. Restart your Next.js development server

### Step 2: Configure Auth Hook in Supabase Dashboard

1. Go to your Supabase project dashboard
2. Navigate to **Authentication** → **Hooks** (in the left sidebar)
3. Find the **"Send Email"** hook section
4. Enable the hook and configure:
   - **Hook Type**: HTTP Endpoint
   - **URL**: `https://your-domain.com/api/auth/send-email`
     - For local testing: `http://localhost:3000/api/auth/send-email`
     - For production: `https://nwos.kr/api/auth/send-email`
   - **Secret**: The same value as your `SUPABASE_AUTH_HOOK_SECRET`
   - **Events**: Select "signup" (and optionally "invite")

5. Click **Save**

### Step 3: Test the Integration

1. Navigate to `/signup` in your application
2. Create a new account with a test email
3. Check that:
   - OTP email is sent via Resend (check Resend dashboard)
   - Email uses your custom Otp.tsx template
   - Code is displayed correctly
   - Email has NWOS dark theme design

### Troubleshooting

**Email not sending:**
- Check Next.js logs for errors from the auth hook endpoint
- Verify `SUPABASE_AUTH_HOOK_SECRET` matches in both .env.local and Supabase dashboard
- Ensure Resend API key is valid and sender email is verified
- Check Supabase dashboard → Authentication → Hooks for error logs

**Supabase still using default emails:**
- Verify the hook is enabled in Supabase dashboard
- Check that the webhook URL is correct and accessible
- Ensure you've selected the correct events (signup, invite)

**Development vs Production:**
- For local development, you may need to use a tunnel service like ngrok to expose your localhost to Supabase
- For production, ensure your webhook URL uses HTTPS

## How It Works

1. User signs up via `auth.signUp()`
2. Supabase triggers the "Send Email" auth hook
3. Supabase sends webhook to `/api/auth/send-email`
4. Our API validates the secret and extracts OTP details
5. `sendOtp()` sends email using custom Otp.tsx template via Resend
6. User receives NWOS-branded OTP email

## Alternative: SMTP Configuration

If you prefer a simpler approach without webhooks, you can configure Resend SMTP directly in Supabase:

1. Go to **Project Settings** → **Authentication**
2. Scroll to **SMTP Settings**
3. Enable **Custom SMTP**
4. Enter:
   - Host: `smtp.resend.com`
   - Port: `465`
   - Username: `resend`
   - Password: Your `RESEND_API_KEY`
   - Sender Email: `no-reply@notify.nwos.kr`
   - Sender Name: `NWOS Notify`

With SMTP, you'll need to customize templates in Supabase dashboard instead of using React Email components.
