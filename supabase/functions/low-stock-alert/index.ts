import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

serve(async () => {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  const { data } = await supabase
    .from('inventory_items')
    .select('name, quantity, reorder_level')
    .eq('is_active', true);

  const low = (data ?? []).filter(i => i.quantity <= i.reorder_level);

  if (low.length) {
    await supabase.from('messages').insert({
      sender_id: Deno.env.get('SYSTEM_PROFILE_ID')!,
      recipient_id: Deno.env.get('ADMIN_PROFILE_ID')!,
      body: `Low stock alert:\n${low.map(i => `• ${i.name}: ${i.quantity} left (reorder at ${i.reorder_level})`).join('\n')}`,
    });
  }

  return new Response(JSON.stringify({ low_stock_count: low.length }), {
    headers: { 'Content-Type': 'application/json' },
  });
});
