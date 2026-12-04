import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, content-type',
  'Content-Type': 'application/json',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  const now = new Date().toISOString();

  const { data: pending, error } = await supabase
    .from('notification_queue')
    .select('*')
    .eq('status', 'pending')
    .lte('send_at', now)
    .limit(50);

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: corsHeaders,
    });
  }

  const results: Array<{ id: string; status: string; error?: string }> = [];

  for (const msg of pending ?? []) {
    try {
      if (msg.channel === 'sms') {
        const accountSid = Deno.env.get('TWILIO_ACCOUNT_SID')!;
        const authToken = Deno.env.get('TWILIO_AUTH_TOKEN')!;
        const from = Deno.env.get('TWILIO_FROM_NUMBER')!;

        const res = await fetch(
          `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,
          {
            method: 'POST',
            headers: {
              Authorization: 'Basic ' + btoa(`${accountSid}:${authToken}`),
              'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: new URLSearchParams({
              To: msg.recipient,
              From: from,
              Body: msg.body ?? 'Appointment reminder from Nexus Physiotherapy.',
            }),
          },
        );

        if (!res.ok) throw new Error(`Twilio ${res.status}: ${await res.text()}`);

        await supabase.from('notification_queue').update({
          status: 'sent',
          sent_at: new Date().toISOString(),
        }).eq('id', msg.id);

        results.push({ id: msg.id, status: 'sent' });
      } else if (msg.channel === 'email') {
        const apiKey = Deno.env.get('RESEND_API_KEY')!;
        const res = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: Deno.env.get('REMINDER_FROM_EMAIL') ?? 'reminders@nexusphysio.clinic',
            to: msg.recipient,
            subject: 'Appointment reminder — Nexus Physiotherapy',
            text: msg.body,
          }),
        });

        if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);

        await supabase.from('notification_queue').update({
          status: 'sent',
          sent_at: new Date().toISOString(),
        }).eq('id', msg.id);

        results.push({ id: msg.id, status: 'sent' });
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      await supabase.from('notification_queue').update({
        status: 'failed',
        error: message,
      }).eq('id', msg.id);
      results.push({ id: msg.id, status: 'failed', error: message });
    }
  }

  return new Response(JSON.stringify({ processed: results.length, results }), {
    headers: corsHeaders,
  });
});
