'use strict';
/* Cloud save settings. Leave both empty and Kodo stays fully offline, exactly as before.

   url  The Supabase project URL, like https://abcdefghijklmnop.supabase.co
   key  The project's PUBLISHABLE key (older projects call it the "anon public" key).
        This key is meant to be shipped inside apps: the database's row level security is what
        protects each learner's data. NEVER put the secret / service_role key in this file.

   See docs/CLOUD.md for the full setup. */
(function (K) {
  K.CLOUD = {
    url: 'https://ixlvhyzraoynxlquanpy.supabase.co',
    key: 'sb_publishable_qig68MtZnb-R6jNqmu3T0w_OuTPTBpQ'
  };
})(typeof window !== 'undefined' ? window.K : globalThis.K);
